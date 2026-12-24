export function Mark() {
  return (
    <svg width="35" height="35" viewBox="0 0 40 40" aria-hidden="true">
      <g transform="rotate(32 20 20)">
        <path fill="#C33226" d="M12 1H28V10H12zM12 12H28L32 22L21 38V25A4 4 0 1 0 19 25V38L8 22Z" />
      </g>
    </svg>
  )
}

// Tiny ink drawings, matched to equipment named in the selected routine.
export function Equipment({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 52"
      width="55"
      height="47"
      fill="#fffcf7"
      stroke="#2c302d"
      strokeWidth="1.85"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {/cable|machine/i.test(name) ? (
        <g>
          <path d="M5 45H57M11 43L13 6H28L30 43H26L25 9H17L15 43ZM19 10V35M6 42H31V45H6Z" />
          <path fill="#da4a33" d="M15 26H26V38H15Z" />
          <path d="M16 30H25M16 34H25M24 9L37 22M35 25L40 20M49 36V45M44 44H56" />
          <rect x="39" y="31" width="20" height="5" rx="2" fill="#41433e" />
          <circle cx="24" cy="9" r="3.5" />
        </g>
      ) : /bench/i.test(name) ? (
        <g>
          <path d="M5 45H60M14 44V12H18V44M15 34H52V43H48V35M8 44H22M44 44H56" />
          <rect x="10" y="28" width="47" height="6" rx="2" fill="#41433e" />
          <path d="M4 14H47V17H4Z" />
          <rect x="9" y="7" width="4" height="17" rx="1" fill="#da4a33" />
          <rect x="34" y="5" width="6" height="21" rx="1.5" fill="#da4a33" />
          <rect x="40" y="8" width="3.5" height="15" rx="1" />
        </g>
      ) : (
        <g transform="rotate(-19 32 26)">
          <path d="M3 24H61V28H3Z" />
          <g fill="#da4a33">
            <rect x="13" y="11" width="7" height="30" rx="2" />
            <rect x="44" y="11" width="7" height="30" rx="2" />
          </g>
          <path d="M25 25L26 27M29 25L30 27M33 25L34 27M37 25L38 27" />
          <rect x="8" y="15" width="5" height="22" rx="2" />
          <rect x="51" y="15" width="5" height="22" rx="2" />
        </g>
      )}
    </svg>
  )
}
