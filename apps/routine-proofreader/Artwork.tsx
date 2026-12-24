// Original document and inspection marks, drawn to share the same offset shadow.
export function Brand() {
  return (
    <svg viewBox="0 0 44 44" width="42" height="42" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="38" height="38" rx="10" fill="#3452cd" />
      <g stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 14h14m-14 6h9m-9 6h4M21 28l3 3 9-12" />
      </g>
    </svg>
  )
}

export function Sheet({ done }: { done: boolean }) {
  return (
    <svg viewBox="0 0 268 158" fill="none" aria-hidden="true" className="sheet">
      <defs>
        <pattern id="ledger-dots" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="4.5" cy="4.5" r=".9" fill="#b3c4f5" />
        </pattern>
      </defs>
      <rect x="9" y="4" width="253" height="150" rx="60" fill="url(#ledger-dots)" />
      <g strokeWidth="2.3" stroke="#324dae" strokeLinejoin="round" strokeLinecap="round">
        <path d="M60 35l-6-6m-8 20-12-2m128 77 13 5m-6 7-4-12M202 30l6-7m4 18 11-2" />
        <g transform="rotate(-10,125,77)">
          <rect x="83" y="21" width="98" height="123" rx="8" fill="#bacafa" />
          <rect x="77" y="15" width="98" height="123" rx="8" fill="#e5ecff" />
          <rect x="71" y="9" width="98" height="123" rx="8" fill="#fff" />
          <path d="M87 27h44" strokeWidth="4" />
          <path d="M87 35h24m-6 18h46m-46 18h34m-34 18h38m-38 18h23" stroke="#98afe4" strokeWidth="3.4" />
          <path d="M87 52l3 3 6-7m-9 23 3 3 6-7m-9 22 3 3 6-7m-9 22 3 3 6-7" />
        </g>
        <path d="M202 99l32 30c7 7-4 18-11 11l-31-33" fill="#3858be" />
        <path d="M211 108l-11 11" />
        <circle cx="174" cy="81" r="38" fill="#c5d4ff" />
        <circle cx="174" cy="81" r="31" fill="white" />
        <path d="M153 80q0-13 13-19" stroke="#d2def9" strokeWidth="4" />
        {done ? (
          <path d="M160 81l10 9 18-20" stroke="#13845e" strokeWidth="6" />
        ) : (
          <>
            <path d="M171 64q3-4 6 0l16 29q2 4-3 4h-32q-5 0-3-4Z" fill="#ffce6c" stroke="#754311" />
            <path d="M174 74v9m0 6v1" strokeWidth="3.6" stroke="#60350d" />
          </>
        )}
      </g>
    </svg>
  )
}
