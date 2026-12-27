export function Judge({ verdict = false, small = false }: { verdict?: boolean; small?: boolean }) {
  return (
    <svg
      viewBox={small ? '30 0 440 450' : '0 0 500 530'}
      role="img"
      aria-label="Judge Brutus, a stern bulldog in a powdered wig, presiding over Gym Court"
    >
      <defs>
        <pattern id={small ? 'tiny-dot' : 'dot'} width="5" height="5" patternUnits="userSpaceOnUse">
          <circle r="1" cx="2" cy="2" fill="#132521" />
        </pattern>
        <g id={small ? 'tiny-spark' : 'spark'} fill="#fce8a6">
          <path d="M0 -24 Q1 -2 14 0 Q1 2 0 24 Q-1 2 -14 0 Q-1 -2 0 -24Z" />
        </g>
        <g id={small ? 'tiny-curl' : 'curl'}>
          <path d="M-17 14C-39 -4 -16 -34 9 -22Q31 -17 24 7C17 27 -14 22 -8 3Q-4 -7 6 -1" fill="#fff4d6" />
          <path d="M-17 13Q-26 2 -17 -7Q-14 15 4 16" fill="#c9bfa5" stroke="none" />
        </g>
        <g id={small ? 'tiny-paw' : 'paw'} fill="#cd8148">
          <path d="M-52 10Q-55 -32 -20 -37Q25 -48 42 -30Q58 -19 53 4L48 19Q19 29 -36 24Q-55 26 -52 10Z" />
          <path d="M-22 22Q-25 4 -17 -7M8 22Q5 0 13 -8M35 19Q33 0 39 -3" fill="none" />
        </g>
      </defs>
      <circle cx="250" cy="230" r="192" fill="#f4c155" />
      <circle cx="250" cy="230" r="184" stroke="#473c24" strokeWidth="1.8" fill="none" />
      <path d="M60 239A190 190 0 0 0 440 239Z" fill={small ? 'url(#tiny-dot)' : 'url(#dot)'} opacity=".24" />
      <use href={small ? '#tiny-spark' : '#spark'} x="64" y="100" />
      <use href={small ? '#tiny-spark' : '#spark'} x="451" y="172" />
      <use href={small ? '#tiny-spark' : '#spark'} x="406" y="54" transform="translate(136 18) scale(.7)" />
      <use href={small ? '#tiny-spark' : '#spark'} x="30" y="298" />
      <g stroke="#172727" strokeWidth="5.5" strokeLinejoin="round" strokeLinecap="round">
        <path fill="#1d3033" d="M68 464Q52 307 164 290L193 269H328L358 290Q432 310 463 464Z" />
        <path
          fill="#42504a"
          d="M81 452Q85 351 157 315L123 383L152 360L132 433M408 423L401 362L438 418L404 336Q432 357 452 448"
        />
        <path
          fill="#f8e9c8"
          d="M189 287L235 305L314 286L300 339L328 398L272 410L262 368L256 410L196 400L225 337Z"
        />
        <path
          fill="#223736"
          d="M173 286L203 347L162 321L200 398L135 322ZM341 281L307 342L354 321L324 393L384 312Z"
        />
        <path fill="#c57441" d="M142 155Q159 79 265 85Q381 90 376 232Q382 314 273 324Q128 322 142 155Z" />
        <path d="M235 128Q252 162 239 193L211 235L317 236Q273 176 283 131Z" fill="#fbe5bb" stroke="none" />
        <g fill="#f7edcd">
          <path d="M131 184Q95 135 133 88Q144 48 179 54C196 9 253 16 268 29Q319 4 345 59Q395 51 404 107Q435 160 386 211L350 156L336 108Q265 146 189 108Z" />
          <path
            d="M157 135C116 55 218 51 215 88Q210 105 193 93M242 87C214 18 313 25 302 71Q297 87 278 78M319 94Q352 45 376 101Q382 127 364 124"
            fill="none"
          />
          {Array.from({ length: 5 }, (_, i) => (
            <g key={i}>
              <use href={small ? '#tiny-curl' : '#curl'} x={139 - 5 * i} y={142 + 35 * i} />
              <use href={small ? '#tiny-curl' : '#curl'} x={375 + 5 * i} y={142 + 35 * i} />
            </g>
          ))}
        </g>
        <path
          d="M186 130Q159 106 134 157L145 212L175 171ZM333 125Q363 108 385 155L378 210L346 167Z"
          fill="#814827"
        />
        <g fill="#fff3cd">
          <path d="M182 165L240 179Q233 202 204 194Q181 189 182 165ZM338 165L280 179Q287 202 316 194Q339 189 338 165Z" />
          <ellipse cx="219" cy="182" rx="7" ry="9" fill="#172727" />
          <ellipse cx="301" cy="182" rx="7" ry="9" fill="#172727" />
        </g>
        <path
          d="M175 162L239 179M281 179L344 162M214 148Q234 146 243 157M278 157Q288 146 308 148"
          fill="none"
          strokeWidth="8"
        />
        <path fill="#f9dfab" d="M191 272Q201 351 276 338Q337 337 337 261Z" />
        <path fill="#192826" d="M212 291Q260 251 316 290Q268 317 212 291Z" />
        <path
          fill="#ffefc9"
          d="M260 211Q183 182 166 237Q146 308 208 298Q234 296 261 268Q285 304 328 296Q373 284 350 229Q332 188 260 211Z"
        />
        <path fill="#1b2728" d="M261 241C241 239 204 205 251 201C319 194 284 235 261 241Z" />
        <path d="M246 213L260 211" stroke="#f5e4be" />
        <path d="M261 240V268M196 256h1M222 247h1M214 268h1M304 248h1M326 257h1M306 270h1" strokeWidth="7" />
        <path fill="#fff8e0" d="M213 298L219 272L235 292ZM284 292L302 272L307 297Z" />
        <path d="M246 314Q261 309 275 314" fill="none" />
        <path
          d="M250 346L212 331M278 346L315 331M252 356L233 382M277 357L288 378"
          fill="none"
          strokeWidth="3"
        />
        <use href={small ? '#tiny-paw' : '#paw'} x="382" y="425" />
        <path fill="#d6924c" d="M-10 448H510V532H-10Z" />
        <path fill="#8c442b" d="M-10 467H510V532H-10Z" />
        <path d="M0 481H500M0 517H500" stroke="#562d23" strokeWidth="4" />
        <rect x="164" y="462" width="264" height="50" rx="4" fill="#fac451" />
        <circle cx="178" cy="487" r="2" />
        <circle cx="414" cy="487" r="2" />
        <text
          x="296"
          y="494"
          stroke="none"
          fill="#182323"
          fontFamily="Georgia,serif"
          fontSize="21"
          fontWeight="bold"
          textAnchor="middle"
        >
          JUDGE BRUTUS
        </text>
        <g data-gavel="" transform={verdict ? 'rotate(-20 121 394)' : 'translate(-21 -4) rotate(9 121 394)'}>
          <path fill="#b85427" d="M96 245L122 245L135 405Q121 431 104 405Z" />
          <rect x="41" y="199" width="139" height="67" fill="#ab5028" rx="12" />
          {[34, 147].map((x) => (
            <g key={x}>
              <rect x={x} y="190" width="37" height="84" fill="#d87a40" rx="6" />
              <path d={`M${x + 8} 202v49`} stroke="#f5ad57" />
            </g>
          ))}
          <rect x="87" y="199" width="44" height="67" fill="#f5bc4f" />
          <path stroke="#f6df88" d="M97 208v40" />
          <use href={small ? '#tiny-paw' : '#paw'} x="116" y="373" transform="rotate(-20 116 373)" />
        </g>
        <path fill="#b95f35" d="M32 447L40 430H139L148 447Z" />
        <path stroke="#fae6ac" d="M18 233L2 213M37 214L28 181M65 209L67 181" fill="none" />
      </g>
    </svg>
  )
}
