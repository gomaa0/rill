const paths = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  library: 'M5 4h4v16H5zM10.500 4h4v16h-4zM16 5l3.500-.8L22 19l-3.500.8z',
  channels: 'M9 5.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7zM3 20c0-3.500 2.700-5.500 6-5.500s6 2 6 5.500M16 6a3 3 0 010 6M18 15c2 .7 3 2.500 3 5',
  settings: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 4v3M12 17v3M4 12h3M17 12h3M6.500 6.500l2 2M15.500 15.500l2 2M17.500 6.500l-2 2M8.500 15.500l-2 2',
  next: 'M9 6l6 6-6 6',
};
export function Icon({ name, size = 22 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
      strokeLinecap="round" strokeLinejoin="round" className={name === 'next' ? 'flip' : undefined} style={{ flex: 'none' }}>
      <path d={paths[name]} />
    </svg>
  );
}
export const Brand = ({ className = '' }: { className?: string }) => (
  <span className={`brand ${className}`}>
    <svg aria-hidden width="16" height="24" viewBox="0 0 18 26" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round"><path d="M9 2c-9 7 9 13 0 22" /></svg>
    Rill
  </span>
);
