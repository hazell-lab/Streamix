import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import ErrorMessage from '../components/ErrorMessage';
import useFetch from '../hooks/useFetch';
import usePageTitle from '../hooks/usePageTitle';
import useYouTubePlayer from '../hooks/useYouTubePlayer';
import { useWatchProgress } from '../context/WatchProgressContext';
import { getDetails } from '../services/tmdb';
import { formatClock, getTitle, getYear, pickTrailer } from '../utils/helpers';
import type { MediaType } from '../types/tmdb';

const SKIP_SECONDS = 10;
const SAVE_EVERY_SECONDS = 5;
const controlClass =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition hover:bg-white/15 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-40';

// Fills the played part of a slider with colour (see .player-range in index.css).
const filled = (value: number, max: number) =>
  ({ '--filled': `${max > 0 ? (value / max) * 100 : 0}%` }) as CSSProperties;

/**
 * Full-window player for /watch/movie/:id and /watch/tv/:id.
 * The controls sit below the picture because YouTube doesn't allow anything on top of its videos.
 */
export default function Watch({ mediaType }: { mediaType: MediaType }) {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: details, loading, error, refetch } = useFetch(() => getDetails(mediaType, id), [mediaType, id]);

  const title = details ? getTitle(details) : '';
  const video = details ? pickTrailer(details.videos?.results ?? []) : null;
  usePageTitle(title ? `Watching ${title}` : '');

  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const { getEntry, saveProgress, removeProgress } = useWatchProgress();
  const player = useYouTubePlayer(stage, video?.key ?? null, getEntry(Number(id), mediaType)?.time);
  const { status, playing, time, duration, volume, muted, togglePlay, seek, skip, setVolume, toggleMute } = player;

  // Remember the place every few seconds, and once more when leaving.
  const latest = useRef({ details, time, duration, ended: false });
  latest.current = { details, time, duration, ended: status === 'ended' };
  const saveStep = Math.floor(time / SAVE_EVERY_SECONDS);

  useEffect(() => {
    const save = () => {
      const now = latest.current;
      if (now.details && !now.ended) saveProgress(now.details, mediaType, now.time, now.duration);
    };
    save();
    return save;
  }, [saveStep, mediaType, saveProgress]);

  // Watched to the end: nothing left to continue.
  useEffect(() => {
    if (status === 'ended') removeProgress(Number(id), mediaType);
  }, [status, id, mediaType, removeProgress]);

  const pageRef = useRef<HTMLElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    const update = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void pageRef.current?.requestFullscreen?.().catch(() => {});
  }, []);

  // Go back to where the visitor came from, or to the title's page from a direct link.
  const leave = useCallback(() => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate(`/${mediaType}/${id}`, { replace: true });
  }, [navigate, mediaType, id]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement;
      const onButton = target.tagName === 'BUTTON';
      const onSlider = target.tagName === 'INPUT';

      const actions: Record<string, (() => void) | undefined> = {
        // Space already presses a focused button, and arrows already move a focused slider.
        ' ': onButton ? undefined : togglePlay,
        k: togglePlay,
        ArrowLeft: onSlider ? undefined : () => skip(-SKIP_SECONDS),
        ArrowRight: onSlider ? undefined : () => skip(SKIP_SECONDS),
        m: toggleMute,
        f: toggleFullscreen,
      };
      const action = actions[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!action) return;
      event.preventDefault();
      action();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [togglePlay, skip, toggleMute, toggleFullscreen]);

  const failed = error || status === 'error';
  const noVideo = details && !video;
  const waiting = loading || (video && status === 'loading');
  const disabled = Boolean(waiting || failed || noVideo);

  return (
    <main ref={pageRef} className="flex h-[100dvh] flex-col bg-black">
      <header className="flex items-center gap-2 px-2 py-2 sm:px-5">
        <button type="button" onClick={leave} aria-label="Back" className={controlClass}>
          <ArrowLeft className="h-6 w-6" aria-hidden="true" />
        </button>
        <h1 className="truncate text-base font-semibold sm:text-lg">{title}</h1>
        {details && <span className="shrink-0 text-sm text-white/60">{getYear(details)}</span>}
      </header>

      <div className="relative min-h-0 flex-1">
        {video && !failed && <div ref={setStage} className="player-stage absolute inset-0" />}

        {waiting && !failed && (
          <div role="status" aria-label="Loading video" className="absolute inset-0 flex items-center justify-center bg-black">
            <Loader2 className="h-12 w-12 animate-spin text-brand" aria-hidden="true" />
          </div>
        )}
        {failed && (
          <div className="absolute inset-0 flex items-center justify-center">
            <ErrorMessage
              title="Couldn't play this video"
              message={error || 'YouTube refused to play it here, or could not be reached.'}
              onRetry={error ? refetch : () => window.location.reload()}
            />
          </div>
        )}
        {noVideo && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-xl font-bold">There's no video for {title} yet</p>
            <button type="button" onClick={leave} className="btn btn-secondary">Go back</button>
          </div>
        )}
      </div>

      <div className="px-3 pb-3 pt-2 sm:px-6 sm:pb-5" role="group" aria-label="Player controls">
        <div className="flex items-center gap-3 text-sm tabular-nums">
          <span className="w-10 text-right">{formatClock(time)}</span>
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.floor(duration))}
            value={Math.floor(time)}
            disabled={disabled}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label="Progress"
            aria-valuetext={`${formatClock(time)} of ${formatClock(duration)}`}
            className="player-range flex-1"
            style={filled(time, duration)}
          />
          <span className="w-10 text-white/60">{formatClock(duration)}</span>
        </div>

        <div className="mt-1 flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => skip(-SKIP_SECONDS)}
            disabled={disabled}
            aria-label={`Back ${SKIP_SECONDS} seconds`}
            className={`${controlClass} relative`}
          >
            <RotateCcw className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
            <span className="absolute text-[9px] font-bold" aria-hidden="true">{SKIP_SECONDS}</span>
          </button>
          <button
            type="button"
            onClick={togglePlay}
            disabled={disabled}
            aria-label={playing ? 'Pause' : status === 'ended' ? 'Play again' : 'Play'}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-black transition hover:bg-white/85 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:opacity-40"
          >
            {playing ? (
              <Pause className="h-6 w-6" fill="currentColor" aria-hidden="true" />
            ) : (
              <Play className="h-6 w-6 translate-x-0.5" fill="currentColor" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => skip(SKIP_SECONDS)}
            disabled={disabled}
            aria-label={`Forward ${SKIP_SECONDS} seconds`}
            className={`${controlClass} relative`}
          >
            <RotateCw className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
            <span className="absolute text-[9px] font-bold" aria-hidden="true">{SKIP_SECONDS}</span>
          </button>

          <button type="button" onClick={toggleMute} disabled={disabled} aria-label={muted ? 'Unmute' : 'Mute'} className={`${controlClass} ml-auto`}>
            {muted ? <VolumeX className="h-6 w-6" aria-hidden="true" /> : <Volume2 className="h-6 w-6" aria-hidden="true" />}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={muted ? 0 : volume}
            disabled={disabled}
            onChange={(event) => setVolume(Number(event.target.value))}
            aria-label="Volume"
            className="player-range hidden w-28 sm:block"
            style={filled(muted ? 0 : volume, 100)}
          />
          {document.fullscreenEnabled && (
            <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? 'Exit full screen' : 'Full screen'} className={controlClass}>
              {fullscreen ? <Minimize className="h-6 w-6" aria-hidden="true" /> : <Maximize className="h-6 w-6" aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
