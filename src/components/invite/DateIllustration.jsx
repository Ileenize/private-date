export default function DateIllustration() {
  return (
    <div className="illustration-wrap" aria-hidden="true">
      <div className="illustration-caption">a date worth looking forward to</div>
      <svg className="date-illustration" viewBox="0 0 480 300" fill="none">
        <ellipse cx="244" cy="256" rx="176" ry="18" fill="#dee4d7" />
        <path
          d="M95 226c-44-80-4-168 87-172 87-3 158 42 167 108 13 97-68 84-137 84S109 252 95 226"
          fill="#e8ecdf"
        />
        <g stroke="#a3b09a" strokeWidth="2" strokeLinecap="round">
          <path
            d="M382 226c-8-40 4-71 22-96M389 195c-29-3-40-20-39-32 21 0 33 14 39 32M393 170c21-3 35-17 34-31-22 2-32 17-34 31M403 145c-5-17-4-30 6-41 12 17 8 30-6 41"
            fill="#c1cfb5"
          />
        </g>
        <g transform="rotate(-11 183 154)">
          <rect
            x="92"
            y="88"
            width="186"
            height="140"
            rx="7"
            fill="#fdfaf2"
            stroke="#cfc6b5"
            strokeWidth="1.5"
          />
          <path
            d="m93 90 93 81 91-81M94 226l65-65m117 65-63-65"
            stroke="#d8cfc0"
            strokeWidth="1.5"
          />
          <path
            d="M184 178s-24-14-24-26c0-12 17-15 24-3 7-12 24-9 24 3 0 12-24 26-24 26"
            fill="#d88b75"
          />
        </g>
        <g transform="rotate(9 290 157)">
          <rect x="229" y="80" width="116" height="151" rx="4" fill="#fffdf7" stroke="#d5cdbc" />
          <rect x="239" y="90" width="96" height="106" fill="#e7c3a5" />
          <path d="M239 162c26-19 61-19 96 2v32h-96z" fill="#ba8667" />
          <ellipse cx="285" cy="166" rx="32" ry="7" fill="#e9c8aa" />
          <path d="M270 132h30v26c0 15-30 15-30 0z" fill="#fff7e9" />
          <path d="M301 138h7c14 0 12 18-7 18" stroke="#fff7e9" strokeWidth="5" />
          <ellipse cx="285" cy="133" rx="15" ry="4" fill="#785f46" />
          <path
            d="M280 121c-7-9 8-11 2-20M292 121c-6-8 8-10 2-17"
            stroke="#fff5e6"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M260 210h47" stroke="#b7ad98" strokeWidth="2" strokeLinecap="round" />
        </g>
        <g stroke="#d39a65" strokeWidth="2.5" strokeLinecap="round">
          <path d="M331 32v11m0 29v11m-25-25h11m29 0h11m-44-18 8 8m20 20 8 8m-36 0 8-8m20-20 8-8" />
          <circle cx="331" cy="58" r="10" fill="#f0dbb7" />
        </g>
        <path d="M73 136c-20-15-30 11-8 22l11 6 5-11c9-22-10-32-8-17" fill="#dba591" />
        <path d="m368 95 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#b2bea2" />
        <path d="M111 48c-15-9-19 9-7 15l8 5 4-8c8-14-5-20-5-12" fill="#dba591" />
        <path
          d="M132 258c38 17 99 19 140 10"
          stroke="#c3bba8"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="3 6"
        />
      </svg>
      <span className="tiny-stamp">
        YOU + ME
        <br />
        <b>sounds like a plan ♡</b>
      </span>
    </div>
  );
}
