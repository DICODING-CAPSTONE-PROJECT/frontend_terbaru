export function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={diagonal ? "size-4 -rotate-45" : "size-4"}
      fill="none"
      viewBox="0 0 24 24"
    >
      <path d="M5 12h14M14 7l5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function FloralChatIcon() {
  return (
    <svg aria-hidden="true" className="size-7" fill="none" viewBox="0 0 32 32">
      <path
        d="M16 12.7c-1.8-5.2 1-8.6 3.5-7.7 2.2.8 1.8 4.8-3.5 7.7Zm0 0c5.2-1.8 8.6 1 7.7 3.5-.8 2.2-4.8 1.8-7.7-3.5Zm0 0c1.8 5.2-1 8.6-3.5 7.7-2.2-.8-1.8-4.8 3.5-7.7Zm0 0c-5.2 1.8-8.6-1-7.7-3.5.8-2.2 4.8-1.8 7.7 3.5Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.3"
      />
      <circle cx="16" cy="12.7" r="1.7" fill="currentColor" />
      <path
        d="M16 21v4.8m0 0c-2.8-2.7-5.3-2.6-6.8-.6 2.3 2.5 4.6 2.6 6.8.6Zm0 0c2.8-2.7 5.3-2.6 6.8-.6-2.3 2.5-4.6 2.6-6.8.6Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.3"
      />
    </svg>
  );
}
