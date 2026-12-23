import { useId } from 'react';
import { ExternalLink } from 'lucide-react';
import LazyImage from './LazyImage';
import useLocalStorage from '../hooks/useLocalStorage';
import { getBrowserRegion, getRegionName, groupProviders, imageUrl } from '../utils/helpers';
import type { WatchRegions } from '../types/tmdb';

interface WhereToWatchProps {
  title: string;
  regions: WatchRegions;
}

// Which services have this title in the visitor's country. The country choice is remembered.
export default function WhereToWatch({ title, regions }: WhereToWatchProps) {
  const [stored, setRegion] = useLocalStorage<unknown>('streamix:region', getBrowserRegion());
  const region = typeof stored === 'string' && /^[A-Z]{2}$/.test(stored) ? stored : 'US';
  const selectId = useId();

  // Always offer the current country, even when the title isn't available there.
  const codes = [...new Set([...Object.keys(regions), region])].sort((a, b) =>
    getRegionName(a).localeCompare(getRegionName(b)),
  );
  const offers = regions[region];
  const groups = groupProviders(offers);

  return (
    <section className="page-x py-4" aria-label="Where to watch">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 className="text-lg font-bold sm:text-xl md:text-2xl">Where to Watch</h2>
        <label htmlFor={selectId} className="sr-only">Country</label>
        <select
          id={selectId}
          value={region}
          onChange={(event) => setRegion(event.target.value)}
          className="max-w-[14rem] rounded-md border border-white/20 bg-surface-raised px-3 py-1.5 text-sm text-white transition hover:border-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          {codes.map((code) => (
            <option key={code} value={code}>{getRegionName(code)}</option>
          ))}
        </select>
      </div>

      {groups.length === 0 ? (
        <p className="mt-4 text-sm text-white/60">
          No service in {getRegionName(region)} has {title} right now. Try another country.
        </p>
      ) : (
        <div key={region} className="mt-4 flex animate-fade-in flex-wrap gap-x-10 gap-y-5">
          {groups.map((group) => (
            <div key={group.label}>
              <h3 className="text-sm font-medium text-white/60">{group.label}</h3>
              <ul className="mt-2 flex flex-wrap gap-3">
                {group.providers.map((provider) => (
                  <li key={provider.provider_id} className="w-16 text-center">
                    <LazyImage
                      src={imageUrl(provider.logo_path, 'w92')}
                      alt=""
                      className="mx-auto h-12 w-12 rounded-xl ring-1 ring-white/10"
                    />
                    <span className="mt-1.5 line-clamp-2 text-xs text-white/80">{provider.provider_name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/50">
        {offers?.link && (
          <a
            href={offers.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 py-1 text-sm text-white/80 underline underline-offset-4 transition hover:text-white"
          >
            See prices and links
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
        <span>Availability data from JustWatch</span>
      </p>
    </section>
  );
}
