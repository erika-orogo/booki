export function Star({
  filled,
  className,
}: {
  filled: boolean
  className: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill={filled ? '#E0B15A' : 'none'}
      stroke={filled ? '#E0B15A' : '#6B4125'}
      strokeWidth="1.5"
    >
      <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" />
    </svg>
  )
}

export function SelectChevron() {
  return (
    <svg
      viewBox="0 0 10 6"
      aria-hidden="true"
      className="pointer-events-none absolute right-4 top-1/2 h-2 w-3 -translate-y-1/2"
      fill="#6B4125"
    >
      <path d="M0 0h10L5 6z" />
    </svg>
  )
}
