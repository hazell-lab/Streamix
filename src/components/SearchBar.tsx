import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  onClear: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  onClear,
  placeholder = 'Movie or TV show',
  autoFocus = false,
  className = '',
}: SearchBarProps) {
  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(value);
      }}
      className={`relative flex items-center ${className}`}
    >
      <Search className="pointer-events-none absolute left-4 h-5 w-5 text-haze" aria-hidden="true" />
      <input
        type="text"
        inputMode="search"
        enterKeyHint="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Search movies and TV shows"
        autoFocus={autoFocus}
        autoComplete="off"
        spellCheck="false"
        className="w-full h-14 rounded-xl border-2 border-velvet-line bg-velvet-raised pl-12 pr-14 text-lg text-chalk placeholder-haze outline-none transition-colors focus:border-ticket"
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="icon-btn absolute right-1.5"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </form>
  );
}
