// The ticket mark plus the name. Used in the header and footer.
export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 44 28" className="h-6 w-auto" aria-hidden="true">
        <path
          className="fill-ticket"
          d="M4 0h36a4 4 0 0 1 4 4v5a5 5 0 0 0 0 10v5a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4v-5a5 5 0 0 0 0-10V4a4 4 0 0 1 4-4z"
        />
        <path className="fill-velvet" d="M17 7l13 7-13 7z" />
      </svg>
      <span className="font-display text-2xl font-extrabold leading-none tracking-tight">Streamix</span>
    </span>
  );
}
