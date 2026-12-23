const paths = {
  play: "M7 4.5v15l12.5-7.5z",
  pause: "M6 4.5h4.5v15H6zM13.5 4.5H18v15h-4.5z",
  next: "M5 5v14l10-7zM16 5h3v14h-3z",
  prev: "M19 5v14L9 12zM5 5h3v14H5z",
  heart: "M12 20.5C5.5 16 2.5 12.6 2.5 8.8 2.5 6 4.6 4 7.2 4c1.9 0 3.6 1 4.8 2.8C13.2 5 14.9 4 16.8 4c2.6 0 4.7 2 4.7 4.8 0 3.8-3 7.2-9.5 11.7z",
  down: "M10.5 3h3v8.5H18L12 18l-6-6.5h4.5zM4 19h16v2.5H4z",
};
export function Icon({ name, outline }: { name: keyof typeof paths; outline?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true" fill={outline ? "none" : "currentColor"} stroke={outline ? "currentColor" : "none"} strokeWidth="2">
      <path d={paths[name]} />
    </svg>
  );
}
