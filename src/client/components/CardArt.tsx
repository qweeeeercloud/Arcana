import { useId } from "react";
import type { Art } from "../domain/types";

const Star = ({ x, y, size = 5 }: { x: number; y: number; size?: number }) => (
  <path
    d={`M${x} ${y - size} Q${x} ${y} ${x + size} ${y} Q${x} ${y} ${x} ${y + size} Q${x} ${y} ${x - size} ${y} Q${x} ${y} ${x} ${y - size}Z`}
    fill="currentColor"
    stroke="none"
  />
);

/** Original line illustrations, drawn as vectors. No source-library images are used. */
export function CardArt({
  kind,
  hero = false,
  theme,
}: {
  kind: Art;
  hero?: boolean;
  theme?: string;
}) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      className={`card-art art-${kind} ${hero ? "hero-art" : ""}`}
      viewBox="0 0 320 240"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`glow${uid}`}>
          <stop stopColor="currentColor" stopOpacity=".3" />
          <stop offset=".5" stopColor="currentColor" stopOpacity=".06" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`fill${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="currentColor" stopOpacity=".26" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".015" />
        </linearGradient>
        <pattern
          id={`grain${uid}`}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="2" r=".45" fill="currentColor" opacity=".14" />
        </pattern>
      </defs>
      <rect width="320" height="240" fill={`url(#grain${uid})`} />
      <ellipse cx="160" cy="126" rx="150" ry="130" fill={`url(#glow${uid})`} />
      {theme && (
        <g
          className="world-ornament"
          stroke="currentColor"
          strokeWidth=".65"
          opacity=".28"
        >
          <g className="sigil-orbit">
            <circle cx="160" cy="119" r="104" strokeDasharray="16 3 2 3" />
            <circle cx="160" cy="119" r="110" strokeWidth=".3" />
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 30} 160 119)`}>
                <path d="m156 16 4-6 4 6m-8-2h8M160 4v3" />
                <circle cx="160" cy="23" r="1.3" fill="currentColor" />
              </g>
            ))}
          </g>
          {theme === "depths" && (
            <g>
              <path
                d="M6 233C61 203 13 156 51 157c26 1 11 37-2 21M0 210c33-26 8-78 40-87 22-6 33 21 18 29M314 233c-55-30-7-77-45-76-26 1-11 37 2 21M320 210c-33-26-8-78-40-87-22-6-33 21-18 29"
                fill={`url(#fill${uid})`}
              />
              <path d="M13 224c45-32-1-57 35-63M307 224c-45-32 1-57-35-63M18 207c27-22 5-60 28-68m256 68c-27-22-5-60-28-68M127 14q33-27 66 0-33 27-66 0Z" />
              <ellipse cx="160" cy="14" rx="3" ry="9" fill="currentColor" />
            </g>
          )}
          {theme === "moonlit" && (
            <g>
              <path d="M2 228c32-22 43-53 32-93M318 228c-32-22-43-53-32-93" />
              {[0, 1, 2, 3, 4].map((i) => (
                <g key={i}>
                  <path
                    d={`M${11 + i * 5} ${216 - i * 13}q-20-18-8-25 18 9 8 25m0 0q29-4 28-19-17-3-28 19`}
                  />
                  <path
                    d={`M${309 - i * 5} ${216 - i * 13}q20-18 8-25-18 9-8 25m0 0q-29-4-28-19 17-3 28 19`}
                  />
                </g>
              ))}
              <circle
                cx="160"
                cy="13"
                r="9"
                fill="currentColor"
                fillOpacity=".3"
              />
              <path d="M125 7a7 7 0 1 0 0 12 8 8 0 0 1 0-12Zm70 0a7 7 0 1 1 0 12 8 8 0 0 0 0-12Z" />
            </g>
          )}
          {theme === "astral" && (
            <g>
              <path
                d="m160 7 100 169H60L160 7Zm0 219L60 57h200L160 226Z"
                strokeWidth=".4"
              />
              <path d="M8 85 46 65 24 34m288 51-38-20 22-31M17 213l22-25-19-19m283 44-22-25 19-19" />
              {[18, 302].map((x) => (
                <g key={x}>
                  <circle cx={x} cy="107" r="9" />
                  <path d={`M${x} 93v29m-10-15h20m-17-7 14 14`} />
                  <path d={`m${x - 4} 137 4-8 4 8-4 8Z`} />
                </g>
              ))}
            </g>
          )}
          {theme === "embers" && (
            <g>
              <path
                d="M6 231c-21-32 26-29 11-67 30 17 4 34 24 41 23-4 2-24 20-44-4 39 31 36 15 71M314 231c21-32-26-29-11-67-30 17-4 34-24 41-23-4-2-24-20-44 4 39-31 36-15 71"
                fill={`url(#fill${uid})`}
              />
              <path d="m14 228 7-23 9 23m260 0 9-23 7 23M140 21l20-17 20 17m-40 0h40" />
              {Array.from({ length: 14 }, (_, i) => (
                <circle
                  key={i}
                  cx={i % 2 ? 295 - i * 3 : 21 + i * 3}
                  cy={55 + i * 11}
                  r={(i % 3) + 0.5}
                  fill="currentColor"
                  stroke="none"
                />
              ))}
            </g>
          )}
        </g>
      )}
      <g stroke="currentColor" strokeWidth=".7" opacity=".35">
        <path d="M30 200V55M290 200V55M50 27H105M215 27H270" />
        <path d="M23 63h14M23 190h14M283 63h14M283 190h14" />
        <circle cx="160" cy="120" r="92" strokeDasharray="1 7" />
      </g>
      <g opacity=".65">
        <Star x={47} y={81} size={3} />
        <Star x={263} y={72} size={4} />
        <Star x={68} y={177} size={3} />
        <Star x={252} y={165} size={3} />
        <Star x={104} y={37} size={2} />
        <Star x={224} y={202} size={2} />
      </g>
      <g
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {kind === "compass" && (
          <>
            <circle cx="160" cy="121" r="77" />
            <circle cx="160" cy="121" r="69" strokeWidth=".6" />
            <circle cx="160" cy="121" r="48" strokeWidth=".5" />
            {Array.from({ length: 48 }, (_, i) => (
              <path
                key={i}
                d={`M160 47v${i % 4 === 0 ? 9 : 3}`}
                transform={`rotate(${i * 7.5} 160 121)`}
                opacity={i % 4 === 0 ? 0.8 : 0.45}
              />
            ))}
            <path
              d="m160 55 11 55 55 11-55 11-11 55-11-55-55-11 55-11Z"
              fill={`url(#fill${uid})`}
            />
            <path d="m160 75 7 39 38 7-38 7-7 39-7-39-38-7 38-7Z" />
            <path
              d="m118 79 42 42 42-42-42 42 42 42-42-42-42 42 42-42Z"
              opacity=".6"
            />
            <circle cx="160" cy="121" r="8" fill="currentColor" />
            <circle cx="160" cy="121" r="3" stroke="#18221c" />
            <path d="M157 34v-9h6v9M157 212v-9h6v9M71 118h-9v6h9M258 118h-9v6h9" />
            <path d="m145 215 15 7 15-7" opacity=".5" />
          </>
        )}
        {kind === "moth" && (
          <>
            <circle cx="160" cy="113" r="76" strokeWidth=".6" />
            <circle
              cx="160"
              cy="113"
              r="69"
              strokeDasharray="2 5"
              opacity=".4"
            />
            {[-1, 1].map((side) => (
              <g key={side} transform={`translate(160 123) scale(${side} 1)`}>
                <path
                  d="M3-9C29-52 62-77 86-67 95-24 49 2 5 8 34 3 62 12 62 40 38 63 7 31 3 8"
                  fill={`url(#fill${uid})`}
                />
                <path
                  d="M6-7C35-35 58-50 78-59M8-3C39-20 63-27 83-43M9 1C37-7 57-11 72-21M7 10C28 16 48 28 55 39M8 13C19 29 33 41 48 43"
                  strokeWidth=".6"
                />
                <path
                  d="M21-18C34-41 60-61 79-60M23-15C39-38 65-49 83-47M22-12C48-29 62-33 80-32"
                  opacity=".5"
                  strokeWidth=".7"
                />
                <ellipse
                  cx="47"
                  cy="-31"
                  rx="13"
                  ry="9"
                  transform="rotate(-35 47 -31)"
                />
                <ellipse
                  cx="47"
                  cy="-31"
                  rx="5"
                  ry="4"
                  transform="rotate(-35 47 -31)"
                  fill="currentColor"
                  opacity=".65"
                />
                <circle cx="33" cy="29" r="7" />
                <circle cx="33" cy="29" r="2" fill="currentColor" />
                <path d="M2-16C2-36 9-43 16-45M2 7l12 16M2-1l17 11" />
              </g>
            ))}
            <ellipse
              cx="160"
              cy="129"
              rx="4"
              ry="23"
              fill="currentColor"
              opacity=".65"
            />
            <circle cx="160" cy="103" r="4" />
            <path d="M150 195h20M153 201h14" opacity=".5" />
          </>
        )}
        {kind === "tree" && (
          <>
            <g opacity=".65" strokeWidth=".7">
              <path d="m60 62 7 15-9-1 9 20m183-40-8 18h8l-13 19M79 61l-6 12m169 32-5 12M108 34l-6 11m97-12-6 11" />
            </g>
            <circle cx="160" cy="114" r="72" strokeWidth=".6" />
            <path
              d="M147 191c7-22 9-49 10-96h6c-2 38 0 70 10 96M157 148l-35-31m38 16 30-31m-34 16-23-25m29 9 15-29"
              fill={`url(#fill${uid})`}
            />
            <path
              d="M112 142c-17 3-31-9-29-21-22-10-14-33 2-37-2-23 18-33 34-26 10-25 36-29 47-12 18-18 47-8 50 10 24-2 37 19 27 36 19 19 6 43-16 43-8 16-27 18-43 9"
              fill={`url(#fill${uid})`}
            />
            {Array.from({ length: 35 }, (_, i) => {
              const x = 95 + ((i * 37) % 134),
                y = 61 + ((i * 23) % 69);
              return (
                <path
                  key={i}
                  d={`M${x} ${y}q-9-8-13 0 8 10 13 0m-4-1 8-7`}
                  strokeWidth=".6"
                  opacity=".6"
                />
              );
            })}
            <path
              d="M147 180c-14 12-25 16-42 17m43-9c-3 15-16 21-27 25m34-22-5 27m11-25 7 25m2-28c12 12 20 15 31 17m-31-25c15 9 32 13 43 13M88 194q72-15 145 0"
              opacity=".65"
            />
            <path d="M151 213h20" />
          </>
        )}
        {kind === "sun" && (
          <>
            <circle cx="160" cy="118" r="37" fill={`url(#fill${uid})`} />
            <circle cx="160" cy="118" r="30" strokeWidth=".5" />
            {Array.from({ length: 24 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 15} 160 118)`}>
                <path
                  d={i % 2 === 0 ? "M160 73c-9-10 9-20 0-33" : "M160 73V57"}
                  strokeWidth={i % 2 === 0 ? 1 : 0.6}
                />
                <circle cx="160" cy="33" r="1" fill="currentColor" />
              </g>
            ))}
            <path
              d="M144 111q6-5 11 0m10 0q6-5 11 0m-16 0-3 15h6m-12 6q9 7 18 0M81 207q79-22 158 0M100 214q60-16 120 0"
              opacity=".7"
            />
            <path
              d="m54 163 33-19 21 14m107 4 21-11 31 17M75 179l30-15m131 9 24 9"
              opacity=".4"
            />
          </>
        )}
        {kind === "moon" && (
          <>
            <circle cx="160" cy="111" r="72" strokeWidth=".5" />
            <path
              d="M176 49c-60-3-75 80-20 101 23 10 47 3 61-14-48 15-83-41-41-87Z"
              fill={`url(#fill${uid})`}
            />
            <path d="M166 56c-43 14-51 65-12 87" strokeWidth=".5" />
            <Star x={198} y={85} size={10} />
            <Star x={218} y={108} size={4} />
            <path
              d="M75 174q25-10 50 0t50 0 50 0 30 0M57 186q25-10 50 0t50 0 50 0 50 0M80 198q25-8 50 0t50 0 50 0M108 209q25-8 50 0t35 0"
              opacity=".55"
            />
            <path d="m140 183 20-15 20 15-40 0m20-15v-17" />
            <path d="m177 80 6 1m-49 37 5 5m-3-25 3-5m6 36 6 5" opacity=".5" />
          </>
        )}
        {kind === "mountain" && (
          <>
            <circle cx="171" cy="89" r="31" fill={`url(#fill${uid})`} />
            <circle cx="171" cy="89" r="39" strokeDasharray="1 5" />
            <path
              d="m55 188 64-100 35 45 31-24 82 80ZM80 188l56-73m-17-27 16 44-20-8-8 9M97 187l60-64 14 22 13-4 17 22m-16-54-4 30 8-5 16 10m-48-21 3 52 15 13"
              fill={`url(#fill${uid})`}
            />
            {Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                d={`m${67 + i * 4} 185 ${29 - i} ${-37 - i * 2}m${193 + i * 4} 185 -${12 + i} -${23 + i}`}
                strokeWidth=".5"
                opacity=".5"
              />
            ))}
            <path
              d="M73 198h173M97 205h123M128 212h64M65 77h44m-30-8h26M217 92h36"
              opacity=".5"
            />
          </>
        )}
        {kind === "eye" && (
          <>
            <path
              d="M69 125q91-92 182 0-91 92-182 0Z"
              fill={`url(#fill${uid})`}
            />
            <path d="M77 123q84-67 166 0M84 138q75 56 152 0" strokeWidth=".5" />
            <circle cx="160" cy="125" r="34" />
            <circle cx="160" cy="125" r="23" />
            <circle cx="160" cy="125" r="10" fill="currentColor" />
            <Star x={167} y={118} size={5} />
            {Array.from({ length: 24 }, (_, i) => (
              <path
                key={i}
                d="M160 95v6"
                transform={`rotate(${i * 15} 160 125)`}
                strokeWidth=".6"
              />
            ))}
            {Array.from({ length: 9 }, (_, i) => (
              <path
                key={i}
                d="M160 66V48m0 137v18"
                transform={`rotate(${(i - 4) * 15} 160 125)`}
                opacity=".6"
              />
            ))}
            <path d="m145 43 15-18 15 18m-15-18v19m-13 170 13 10 13-10" />
            <circle cx="160" cy="61" r="3" />
          </>
        )}
        {kind === "portal" && (
          <>
            <path
              d="M88 187V92a72 72 0 0 1 144 0v95ZM98 187V92a62 62 0 0 1 124 0v95M111 185V93a49 49 0 0 1 98 0v92"
              fill={`url(#fill${uid})`}
            />
            <path
              d="M111 188 136 149V94a24 24 0 0 1 48 0v55l25 39m-73-39h48M105 196h110M97 204h126M89 212h142M80 220h160M135 157h51m-56 8h60m-66 9h72m-77 8h83"
              opacity=".7"
            />
            <path d="M82 183h23m110 0h23M84 175h21m110 0h22M83 103h16m122 0h15M104 55l12 9m91-9-12 9M156 25v20m-58 84h12m100 0h11" />
            <Star x={160} y={108} size={13} />
            <circle cx="160" cy="108" r="21" strokeWidth=".5" />
            {hero && (
              <g opacity=".8">
                <path d="M81 219C48 208 64 178 50 162 33 142 19 164 34 177c11 9 19-8 9-12M239 219c33-11 17-41 31-57 17-20 31 2 16 15-11 9-19-8-9-12M86 206C61 178 83 151 65 138 50 127 39 147 53 152M234 206c25-28 3-55 21-68 15-11 26 9 12 14" />
                <path
                  d="M80 224C37 204 61 187 43 168m197 56c43-20 19-37 37-56"
                  strokeWidth=".5"
                />
                <path d="M140 11q20-20 40 0-20 20-40 0Z" />
                <ellipse cx="160" cy="11" rx="3" ry="7" fill="currentColor" />
              </g>
            )}
          </>
        )}
        {kind === "flower" && (
          <>
            <circle cx="160" cy="112" r="75" strokeWidth=".5" />
            <path
              d="M160 203v-70m0 53c-29 0-40-15-43-29 27-1 40 13 43 29Zm0-17c29 0 41-16 44-30-26 0-42 16-44 30Z"
              fill={`url(#fill${uid})`}
            />
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 45} 160 102)`}>
                <path
                  d="M157 93C131 61 145 39 160 29c17 14 30 35 3 64"
                  fill={`url(#fill${uid})`}
                />
                <path d="M160 84V43m-3 30-6-14m12 14 6-14" strokeWidth=".5" />
              </g>
            ))}
            <circle cx="160" cy="102" r="14" />
            <circle cx="160" cy="102" r="7" fill="currentColor" opacity=".5" />
            <path
              d="M128 166l29 18m39-35-33 18M150 211h20m-25 6h30"
              opacity=".6"
            />
          </>
        )}
        {kind === "wave" && (
          <>
            <circle cx="176" cy="89" r="45" strokeWidth=".5" />
            <path
              d="M62 178c52 8 69-89 117-80 43 6 31 56 5 42 25-4 22-24 5-24-27 0-25 73-88 73"
              fill={`url(#fill${uid})`}
            />
            <path
              d="M66 188c70 21 91-54 111-61m-91 51c42-6 60-84 96-72m-80 66c37-26 46-61 68-60m-32 61c30-12 48-13 68-3 19 9 33 8 52-1M70 199q28-10 57 0t58 0 61 0M96 210q28-10 57 0t61 0"
              opacity=".65"
            />
            <path
              d="M192 77c1-11 17-15 20-6 18-12 33 10 16 14h-36m-104 13c1-11 16-12 20-6 11-8 26 9 9 11H82"
              opacity=".5"
            />
            <Star x={124} y={63} size={7} />
          </>
        )}
        {kind === "hourglass" && (
          <>
            <circle cx="160" cy="119" r="80" strokeWidth=".5" />
            <path
              d="M121 54h78v9h-78ZM121 184h78v9h-78ZM129 63c-3 32 7 43 26 59-19 15-29 29-26 62m62-121c3 32-7 43-26 59 19 15 29 29 26 62"
              fill={`url(#fill${uid})`}
            />
            <path
              d="M137 78h46c-2 16-13 26-23 35-11-10-22-20-23-35ZM136 179c4-12 18-17 24-31 7 14 21 19 25 31Z"
              fill="currentColor"
              fillOpacity=".13"
            />
            <path
              d="M160 123v16m-3-4h6M142 83h36m-32 5h28m-27 84h26m-31 4h36M110 60h-7v-9m107 9h7v-9M106 183h-6v9m114-9h6v9"
              strokeWidth=".7"
            />
            <path
              d="m88 108-9 10 9 10m144-20 9 10-9 10M156 27h8m-4-4v8m-4 180h8m-4-4v8"
              opacity=".7"
            />
          </>
        )}
        {kind === "feather" && (
          <>
            <circle cx="160" cy="117" r="75" strokeWidth=".5" />
            <path
              d="M108 183c-9-39 4-80 33-100 22-18 50-28 84-36-2 30-12 65-36 88-18 19-46 28-70 39Z"
              fill={`url(#fill${uid})`}
            />
            <path
              d="M92 204 207 65M114 176l-1-42m5 34 0-48m7 39 3-53m5 44 4-54m4 45 9-52m0 40 11-47m-47 94 44-8m-36-2 50-13m-42 3 55-20m-46 10 55-25m-47 15 52-32m-43 21 45-33m-36 23 37-33"
              strokeWidth=".7"
            />
            <path d="M94 210h37m-22 7h42M225 167h19m-10-10v20" opacity=".45" />
          </>
        )}
      </g>
      <path
        d="M127 230h24l9-4 9 4h24"
        stroke="currentColor"
        strokeWidth=".6"
        opacity=".4"
      />
    </svg>
  );
}
