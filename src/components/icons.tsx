import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;
const base = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

export const ArrowIcon = (p: P) => (
  <svg width="16" height="16" viewBox="0 0 24 24" strokeWidth={2.2} {...base} {...p}><path className="arrow" d="M7 17 17 7M9 7h8v8" /></svg>
);
export const BackIcon = (p: P) => (
  <svg width="16" height="16" viewBox="0 0 24 24" strokeWidth={2.2} {...base} {...p}><path d="M15 6l-6 6 6 6" /></svg>
);
export const PhoneIcon = (p: P) => (
  <svg width="15" height="15" viewBox="0 0 24 24" strokeWidth={2} className="ph" {...base} {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
);
export const CheckIcon = (p: P) => (
  <svg width="11" height="11" viewBox="0 0 24 24" strokeWidth={3.2} {...base} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const PlusIcon = (p: P) => (
  <svg width="14" height="14" viewBox="0 0 24 24" strokeWidth={2.4} {...base} {...p}><path d="M12 4v16M4 12h16" /></svg>
);
export const ChatIcon = (p: P) => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth={1.8} {...base} {...p}><path d="M4 20l1.3-4A8 8 0 1 1 8 19z" /></svg>
);
export const InstagramIcon = (p: P) => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth={1.8} {...base} {...p}><rect x="4" y="4" width="16" height="16" rx="4" /><circle cx="12" cy="12" r="3.5" /></svg>
);

/** The Huurbaken mark: a sharp roof line with a single beacon dot beneath it. */
export const LogoMark = ({ color = 'currentColor', ...p }: P & { color?: string }) => (
  <svg width="30" height="30" viewBox="0 0 48 48" aria-hidden {...p}>
    <path d="M5 30 24 9l19 21" fill="none" stroke={color} strokeWidth="7" />
    <circle cx="24" cy="36" r="5.2" fill="#EB6A2C" />
  </svg>
);
