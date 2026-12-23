import { useCallback, useEffect, useRef, useState } from 'react';

// The few parts of YouTube's IFrame Player API this app uses.
interface YouTubePlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  isMuted: () => boolean;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

interface YouTubeApi {
  Player: new (
    element: HTMLElement,
    options: {
      host: string;
      videoId: string;
      width: string;
      height: string;
      playerVars: Record<string, number>;
      events: {
        onReady: () => void;
        onStateChange: (event: { data: number }) => void;
        onError: () => void;
      };
    },
  ) => YouTubePlayer;
}

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const ENDED = 0;
const PLAYING = 1;
const PAUSED = 2;
const BUFFERING = 3;

let apiPromise: Promise<YouTubeApi> | null = null;

// Adds YouTube's script the first time a player is opened, never before.
function loadApi(): Promise<YouTubeApi> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  apiPromise ??= new Promise<YouTubeApi>((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => {
      if (window.YT) resolve(window.YT);
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => {
      script.remove();
      apiPromise = null; // let "Try again" really try again
      reject(new Error('YouTube could not be reached.'));
    };
    document.head.append(script);
  });
  return apiPromise;
}

export type PlayerStatus = 'loading' | 'ready' | 'playing' | 'paused' | 'buffering' | 'ended' | 'error';

/**
 * Runs a YouTube video inside `container` and reports what it is doing.
 * The video's own controls are hidden, so the page supplies them.
 */
export default function useYouTubePlayer(container: HTMLElement | null, videoId: string | null, startAt = 0) {
  // Only read when a video is created, so saving progress never restarts it.
  const startAtRef = useRef(startAt);
  startAtRef.current = startAt;

  const playerRef = useRef<YouTubePlayer | null>(null);
  const [status, setStatus] = useState<PlayerStatus>('loading');
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(100);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (!container || !videoId) return undefined;
    let cancelled = false;
    let created: YouTubePlayer | null = null;
    setStatus('loading');
    setTime(0);
    setDuration(0);

    // YouTube swaps this element for its iframe, so it must not be one React manages.
    const mount = document.createElement('div');
    container.append(mount);

    loadApi()
      .then((api) => {
        if (cancelled) return;
        const player = new api.Player(mount, {
          host: 'https://www.youtube-nocookie.com',
          videoId,
          width: '100%',
          height: '100%',
          playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, rel: 0, playsinline: 1, start: Math.floor(startAtRef.current) },
          events: {
            onReady: () => {
              if (cancelled) return;
              playerRef.current = player;
              setDuration(player.getDuration());
              setVolumeState(player.getVolume());
              setMuted(player.isMuted());
              setStatus((current) => (current === 'loading' ? 'ready' : current));
            },
            onStateChange: ({ data }) => {
              if (cancelled) return;
              if (data === PLAYING) setStatus('playing');
              else if (data === PAUSED) setStatus('paused');
              else if (data === BUFFERING) setStatus('buffering');
              else if (data === ENDED) setStatus('ended');
            },
            onError: () => {
              if (!cancelled) setStatus('error');
            },
          },
        });
        created = player;
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    const timer = setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      setTime(player.getCurrentTime());
      setDuration(player.getDuration());
    }, 250);

    return () => {
      cancelled = true;
      clearInterval(timer);
      playerRef.current = null;
      created?.destroy();
      container.replaceChildren();
    };
  }, [container, videoId]);

  const playing = status === 'playing' || status === 'buffering';

  const togglePlay = useCallback(() => {
    if (playing) playerRef.current?.pauseVideo();
    else playerRef.current?.playVideo();
  }, [playing]);

  const seek = useCallback((seconds: number) => {
    const player = playerRef.current;
    if (!player) return;
    const target = Math.min(Math.max(seconds, 0), player.getDuration());
    player.seekTo(target, true);
    setTime(target);
  }, []);

  const skip = useCallback((seconds: number) => {
    const player = playerRef.current;
    if (player) seek(player.getCurrentTime() + seconds);
  }, [seek]);

  const setVolume = useCallback((value: number) => {
    playerRef.current?.setVolume(value);
    if (value > 0) playerRef.current?.unMute();
    setVolumeState(value);
    setMuted(value === 0);
  }, []);

  const toggleMute = useCallback(() => {
    if (muted) playerRef.current?.unMute();
    else playerRef.current?.mute();
    setMuted(!muted);
  }, [muted]);

  return { status, playing, time, duration, volume, muted, togglePlay, seek, skip, setVolume, toggleMute };
}
