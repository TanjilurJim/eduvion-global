// Reuse a silhouette at different scales so the group throws caps in staggered arcs.
function Graduate({
  x,
  y,
  scale,
  delay,
}: {
  x: number;
  y: number;
  scale: number;
  delay: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="#102a58">
      <path d="M-14 0l-1-51 8-16 8 2 6 17L3 0H-5l-1-36L-9 0ZM-24-31l9-52q14-9 29 0l11 52Z" />
      <circle cy="-96" r="11" />
      <path d="M-12-83L0-65 13-83 0-73Z" fill="#ffad56" />
      <g stroke="#102a58" strokeWidth="9" strokeLinecap="round" fill="none">
        <path d="M-10-78l-19-12-12-24" />
        <path
          className="arm"
          style={{ animationDelay: delay + "s" }}
          d="M10-78l19-19 9-24"
        />
      </g>
      <g className="hat" style={{ animationDelay: delay + "s" }}>
        <path
          d="M19-130l20-8 21 8-21 8Z M28-124v6q11 5 22 0v-6l-11 4Z"
          fill="#ed711d"
        />
        <path
          d="M40-130h16v15"
          stroke="#102a58"
          strokeWidth="1.7"
          fill="none"
        />
      </g>
    </g>
  );
}

// Layer original landmarks and graduates over a sunset that flows into the contact area.
export default function Graduation() {
  return (
    <div className="panorama">
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 400"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id="sky" x2="0" y2="1">
            <stop stopColor="white" />
            <stop offset=".65" stopColor="#ffdec8" />
            <stop offset="1" stopColor="#91a8d8" />
          </linearGradient>
          <g id="tree">
            <path
              d="M-10 0Q0-52-8-88l-45-47 47 34 5-82 6 76 52-44-50 62L10 0"
              fill="#233e70"
            />
            {Array.from({ length: 48 }, (_, i) => (
              <circle
                key={i}
                cx={Math.round(Math.sin(i * 2.4) * Math.sqrt(i) * 13)}
                cy={Math.round(-157 + Math.cos(i * 2.4) * Math.sqrt(i) * 8)}
                r={18 + (i % 13)}
                fill={["#f79149", "#faaf68", "#dd6560", "#ee7760"][i % 4]}
                opacity=".85"
              />
            ))}
          </g>
          <g id="bird">
            <path
              d="M0 0q8-2 13 6 4-10 14-10"
              fill="none"
              stroke="#29446e"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        </defs>
        <path fill="url(#sky)" d="M0 0h1440v400H0z" />
        <circle cx="735" cy="220" r="128" fill="#fff7df" />
        <path
          fill="#a1afd1"
          d="M0 243Q190 120 400 226T810 233T1160 206T1440 208V300H0"
        />
        <g fill="#7189b6">
          {Array.from({ length: 64 }, (_, i) => (
            <rect
              key={i}
              x={23 * i}
              width={16 + (i % 8)}
              y={202 + ((i * 37) % 62)}
              height={85}
            />
          ))}
        </g>
        {/* Toronto and Auckland towers, Sydney Harbour and the London clock tower. */}
        <g fill="#425d91">
          <path d="M265 277l10-132-12-6v-11h12l4-98 4 98h12v11l-12 6 12 132ZM1129 275l11-117-14-6-5-14h17l5-78 4 78h17l-5 14-13 6 13 117Z" />
          <path d="M1002 277V143h-6l12-26 9-50 9 50 12 26h-6v134Z" />
          <circle cx="1017" cy="161" r="12" fill="#fff1d8" />
          <path stroke="#425d91" strokeWidth="3" d="M1017 151v10l7 3" />
          <path d="M330 253h355v9H330zM352 222h17v57h-17zM646 222h17v57h-17z" />
        </g>
        <g fill="none" stroke="#425d91">
          <path
            d="M359 248Q508 42 655 248M359 248Q508 75 655 248"
            strokeWidth="5"
          />
          {Array.from({ length: 19 }, (_, i) => (
            <path
              key={i}
              d={`M${367 + i * 15} 253V${Math.round(146 + 94 * ((i - 9) / 9) ** 2)}`}
              strokeWidth="2"
            />
          ))}
        </g>
        <path
          d="M784 268Q775 225 748 207Q820 209 845 268Q832 202 795 174Q890 177 900 267Q912 217 982 217Q950 238 940 268Z"
          fill="#fff5e9"
          stroke="#7087b0"
          strokeWidth="3"
        />
        <path d="M750 269h212l-14 12H770Z" fill="#425d91" />
        <path fill="#afbdd9" d="M0 280h1440v90H0z" />
        <g className="birds">
          <use href="#bird" x="764" y="57" />
          <use href="#bird" x="800" y="81" />
          <use href="#bird" x="835" y="49" />
        </g>
        <use href="#tree" transform="translate(125 339) scale(1.35)" />
        <use href="#tree" transform="translate(1345 351) scale(1.1)" />
        <path
          fill="#385488"
          d="M0 297Q280 369 601 328T1080 320T1440 295V400H0Z"
        />
        <Graduate x={635} y={360} scale={0.83} delay={-0.25} />
        <Graduate x={720} y={360} scale={1} delay={0} />
        <Graduate x={807} y={363} scale={0.9} delay={-0.55} />
        <path
          fill="#102a58"
          d="M0 304Q210 312 366 349T766 352T1120 341T1440 310V400H0Z"
        />
      </svg>
    </div>
  );
}
