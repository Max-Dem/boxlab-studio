"use client";

import { forwardRef, useId } from "react";
import type { Project } from "@/data/projects";

interface ProjectArtworkProps {
  project: Project;
  variant?: number;
  mode?: "after" | "before";
  className?: string;
}

function buildWavePaths(accentPhase: number) {
  const paths: string[] = [];
  for (let row = 0; row < 26; row += 1) {
    const points: string[] = [];
    const baseY = 210 + row * 22;
    for (let col = 0; col <= 64; col += 1) {
      const x = col * 20 - 40;
      const envelope = Math.exp(-Math.pow((x - 610) / 380, 2));
      const y = baseY + Math.sin(col * 0.32 + row * 0.36 + accentPhase) * 54 * envelope;
      points.push(`${col === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    paths.push(points.join(" "));
  }
  return paths;
}

const WAVE_PATHS = buildWavePaths(0.4);
const WAVE_PATHS_ALT = buildWavePaths(2.2);

const ProjectArtwork = forwardRef<SVGSVGElement, ProjectArtworkProps>(function ProjectArtwork(
  { project, variant = 0, mode = "after", className },
  ref,
) {
  const uid = useId().replace(/:/g, "");
  const isBefore = mode === "before";
  const accent = isBefore ? "#6E727C" : project.accent;
  const secondary = isBefore ? "#3B3E46" : project.secondary;
  const bg = isBefore ? "#17181B" : project.background;
  const bg2Id = `bg-${uid}`;
  const chromeId = `chrome-${uid}`;
  const glowId = `glow-${uid}`;
  const gridId = `grid-${uid}`;
  const accentGradId = `accent-${uid}`;
  const seed = Number(project.index) + variant * 3;
  const compositionMode =
    variant === 0
      ? project.variant
      : variant === 1
        ? "chrome"
        : variant === 2
          ? "monolith"
          : project.variant;

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width="1200"
      viewBox={variant === 2 ? "0 0 675 900" : "0 0 1200 900"}
      preserveAspectRatio={variant === 2 ? "xMinYMid slice" : "xMidYMid slice"}
      className={className}
      role="img"
      aria-label={`${project.title} — ${project.subtitle}`}
    >
      <defs>
        <radialGradient id={bg2Id} cx="62%" cy="42%" r="72%">
          <stop offset="0%" stopColor={isBefore ? "#2B2D33" : accent} stopOpacity={isBefore ? "0.22" : "0.26"} />
          <stop offset="52%" stopColor={bg} stopOpacity="1" />
          <stop offset="100%" stopColor="#050507" stopOpacity="1" />
        </radialGradient>
        <linearGradient id={chromeId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isBefore ? "#8A8D95" : "#F8FAFF"} />
          <stop offset="20%" stopColor={isBefore ? "#3E4149" : "#6E7687"} />
          <stop offset="38%" stopColor={isBefore ? "#B4B7BF" : "#FFFFFF"} />
          <stop offset="54%" stopColor={isBefore ? "#25272D" : "#161923"} />
          <stop offset="72%" stopColor={accent} />
          <stop offset="88%" stopColor={secondary} />
          <stop offset="100%" stopColor={isBefore ? "#52555D" : "#12141B"} />
        </linearGradient>
        <linearGradient id={accentGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={accent} stopOpacity="0" />
          <stop offset="50%" stopColor={accent} />
          <stop offset="100%" stopColor={secondary} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accent} stopOpacity={isBefore ? "0.18" : "0.52"} />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <pattern id={gridId} width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="1200" height="900" fill={`url(#${bg2Id})`} />
      <rect width="1200" height="900" fill={`url(#${gridId})`} />
      <circle cx="700" cy="420" r="420" fill={`url(#${glowId})`} />

      <g stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1">
        <line x1="48" y1="72" x2="72" y2="72" />
        <line x1="60" y1="60" x2="60" y2="84" />
        <line x1="1128" y1="72" x2="1152" y2="72" />
        <line x1="1140" y1="60" x2="1140" y2="84" />
        <line x1="48" y1="828" x2="72" y2="828" />
        <line x1="60" y1="816" x2="60" y2="840" />
        <line x1="1128" y1="828" x2="1152" y2="828" />
        <line x1="1140" y1="816" x2="1140" y2="840" />
      </g>

      {isBefore ? (
        <g>
          <rect x="140" y="150" width="920" height="590" fill="#202227" stroke="#454850" />
          <rect x="140" y="150" width="920" height="42" fill="#2B2D34" />
          <circle cx="168" cy="171" r="5" fill="#555861" />
          <circle cx="186" cy="171" r="5" fill="#555861" />
          <rect x="190" y="232" width="520" height="26" fill="#4C4F58" />
          <rect x="190" y="274" width="380" height="26" fill="#3C3F47" />
          <rect x="190" y="338" width="150" height="38" fill="#5D606A" />
          <rect x="190" y="428" width="520" height="250" fill="#2C2E35" stroke="#454850" />
          <rect x="734" y="232" width="276" height="446" fill="#292B31" stroke="#3E4149" />
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <rect key={row} x="758" y={266 + row * 62} width="210" height="14" fill="#444750" />
          ))}
          <text x="190" y="775" fill="#7E818B" fontSize="16" fontFamily="'JetBrains Mono', Consolas, monospace" letterSpacing="1">
            ИСХОДНЫЙ МАКЕТ · СТАТИЧНЫЙ ЭКРАН
          </text>
        </g>
      ) : compositionMode === "chrome" ? (
        <g>
          <circle cx="650" cy="435" r="268" fill="none" stroke={accent} strokeOpacity="0.48" strokeWidth="2" strokeDasharray="8 14" />
          <circle cx="650" cy="435" r="320" fill="none" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" />
          <g transform={`translate(650 430) rotate(${-18 + seed * 7})`}>
            <ellipse cx="0" cy="0" rx="270" ry="224" fill={`url(#${chromeId})`} />
            <ellipse cx="-34" cy="-30" rx="190" ry="136" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="3" />
            <path d="M -238 -30 C -90 -210 110 220 248 -42 C 110 70 -80 -95 -238 -30 Z" fill={accent} fillOpacity="0.32" />
            <ellipse cx="-70" cy="-88" rx="92" ry="34" fill="#FFFFFF" opacity="0.68" transform="rotate(-22)" />
            <ellipse cx="84" cy="112" rx="120" ry="28" fill={secondary} opacity="0.35" transform="rotate(-18)" />
          </g>
          {WAVE_PATHS.slice(6, 20).map((d, index) => (
            <path key={index} d={d} fill="none" stroke={index % 3 === 0 ? accent : "#FFFFFF"} strokeOpacity={index % 3 === 0 ? 0.36 : 0.12} strokeWidth="1.2" />
          ))}
        </g>
      ) : compositionMode === "monolith" ? (
        <g transform={`translate(${variant === 2 ? -205 : 0} ${variant === 2 ? 25 : 0}) rotate(${-12 + variant * 4} 600 450)`}>
          <polygon points="360,220 690,130 900,290 570,390" fill={`url(#${chromeId})`} />
          <polygon points="570,390 900,290 900,650 570,760" fill="#0D0F14" stroke={accent} strokeOpacity="0.65" strokeWidth="2" />
          <polygon points="360,220 570,390 570,760 360,580" fill="#1E222C" stroke="#FFFFFF" strokeOpacity="0.22" />
          <polygon points="390,238 690,154 872,292 574,374" fill="none" stroke={accent} strokeWidth="3" strokeOpacity="0.8" />
          {Array.from({ length: 11 }).map((_, i) => (
            <line key={i} x1={612 + i * 24} y1={418 - i * 8} x2={612 + i * 24} y2={700 - i * 8} stroke={accent} strokeOpacity={i % 3 === 0 ? 0.55 : 0.18} strokeWidth="2" />
          ))}
          <line x1="160" y1="160" x2="1040" y2="740" stroke={`url(#${accentGradId})`} strokeWidth="2" />
        </g>
      ) : compositionMode === "orbital" || compositionMode === "prism" ? (
        <g transform={`translate(650 435)`}>
          {[0, 1, 2, 3, 4].map((ring) => (
            <ellipse
              key={ring}
              cx="0"
              cy="0"
              rx={310 - ring * 48}
              ry={125 - ring * 18 + variant * 8}
              fill="none"
              stroke={ring % 2 === 0 ? accent : secondary}
              strokeOpacity={0.35 + ring * 0.1}
              strokeWidth={ring === 0 ? 3 : 1.5}
              transform={`rotate(${-28 + ring * 19 + variant * 6})`}
            />
          ))}
          <polygon points="0,-215 186,118 -186,118" fill={`url(#${chromeId})`} stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="2" />
          <polygon points="0,-215 186,118 0,62" fill="#0A0C12" fillOpacity="0.45" />
          <polygon points="0,-215 -186,118 0,62" fill={accent} fillOpacity="0.18" />
          {Array.from({ length: 32 }).map((_, i) => {
            const angle = (i / 32) * Math.PI * 2;
            const inner = 330;
            const outer = i % 4 === 0 ? 370 : 348;
            return (
              <line
                key={i}
                x1={(Math.cos(angle) * inner).toFixed(2)}
                y1={(Math.sin(angle) * inner).toFixed(2)}
                x2={(Math.cos(angle) * outer).toFixed(2)}
                y2={(Math.sin(angle) * outer).toFixed(2)}
                stroke={i % 4 === 0 ? accent : "#FFFFFF"}
                strokeOpacity={i % 4 === 0 ? 0.8 : 0.25}
              />
            );
          })}
        </g>
      ) : (
        <g>
          {Array.from({ length: 18 }).map((_, i) => {
            const y = 165 + i * 34;
            const width = 320 + Math.sin(i * 0.7 + seed) * 190 + variant * 30;
            return (
              <g key={i}>
                <rect x={160 + (i % 3) * 34} y={y} width={width.toFixed(2)} height="14" fill={i % 4 === 0 ? accent : "#E9ECF2"} fillOpacity={i % 4 === 0 ? 0.95 : Number((0.85 - i * 0.03).toFixed(2))} transform={`skewX(${-22 + (i % 5) * 5})`} />
              </g>
            );
          })}
          <circle cx="910" cy="560" r="170" fill="none" stroke={secondary} strokeWidth="28" strokeOpacity="0.22" />
          <circle cx="910" cy="560" r="170" fill="none" stroke={accent} strokeWidth="3" strokeDasharray="40 18" />
        </g>
      )}

      {variant === 3 && !isBefore && (
        <g opacity="0.94">
          {(WAVE_PATHS_ALT.length ? WAVE_PATHS_ALT : WAVE_PATHS).slice(0, 18).map((d, i) => (
            <path key={i} d={d} fill="none" stroke={i % 4 === 0 ? accent : secondary} strokeOpacity={i % 4 === 0 ? 0.9 : 0.45} strokeWidth={i % 4 === 0 ? 2.4 : 1.2} />
          ))}
          <rect x="110" y="120" width="980" height="660" fill="none" stroke={accent} strokeOpacity="0.35" />
        </g>
      )}

      <g fontFamily="'JetBrains Mono', Consolas, monospace" fontSize="14" letterSpacing="1" fill="#D9DDE7" fillOpacity="0.85">
        <text x="60" y="112">BoxLab · Кейс {project.index}</text>
        <text x={variant === 2 ? "540" : "940"} y="112">{project.year}</text>
        <text x="60" y="792">{isBefore ? `ДО РЕДИЗАЙНА · ${project.before.conversion}` : `ПОСЛЕ РЕДИЗАЙНА · ${project.after.conversion}`}</text>
        <text x={variant === 2 ? "500" : "932"} y="792" fill={accent}>{project.client.split(" ")[0].toUpperCase()}</text>
      </g>

      <text
        x="56"
        y={variant === 0 ? 688 : 708}
        fill={isBefore ? "#9A9DA8" : "#F5F6F8"}
        fontSize={variant === 2 ? (project.title.length > 7 ? "84" : "112") : project.title.length > 8 ? "108" : "142"}
        fontWeight="700"
        fontFamily="'Space Grotesk', 'Onest', Bahnschrift, sans-serif"
        letterSpacing="-4"
      >
        {project.title}
      </text>
      <rect x="58" y={variant === 0 ? 712 : 730} width={isBefore ? 180 : 260} height="5" fill={accent} />
      <text x="58" y={variant === 0 ? 752 : 764} fill={accent} fontSize="20" fontWeight="600" fontFamily="'Onest', Bahnschrift, sans-serif">
        {isBefore ? "До редизайна" : project.categories.join(" · ")}
      </text>
    </svg>
  );
});

export default ProjectArtwork;
