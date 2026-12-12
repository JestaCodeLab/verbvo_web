/** Wraps a page so its content fades in on every navigation. Used by template.tsx files, which remount per page. */
export function PageEnter({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`page-enter ${className}`}>{children}</div>;
}
