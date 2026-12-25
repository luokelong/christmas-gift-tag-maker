import React from 'react';
import type { MotifId } from '../types/print';

export interface MotifPalette {
  ink: string;
  accent: string;
  earth: string;
  paper: string;
  subtle: string;
}

export interface MotifDefinition {
  id: MotifId;
  label: string;
  flourish: 'berry-sprig' | 'heart-sprigs';
}

export const NORDIC_MOTIFS: MotifDefinition[] = [
  { id: 'reindeer', label: 'Leaping Reindeer', flourish: 'berry-sprig' },
  { id: 'nordic-star', label: 'Nordic Star', flourish: 'heart-sprigs' },
  { id: 'robin', label: 'Winter Robin', flourish: 'berry-sprig' },
  { id: 'pine-forest', label: 'Pine Forest', flourish: 'heart-sprigs' },
  { id: 'bauble', label: 'Holiday Bauble', flourish: 'heart-sprigs' },
  { id: 'fox', label: 'Woodland Fox', flourish: 'berry-sprig' },
  { id: 'snowflake', label: 'Berry Snowflake', flourish: 'heart-sprigs' },
  { id: 'mushrooms', label: 'Forest Toadstools', flourish: 'berry-sprig' },
  { id: 'pinecones', label: 'Pinecones & Bough', flourish: 'berry-sprig' },
  { id: 'cabin', label: 'Snowy Cabin', flourish: 'heart-sprigs' },
  { id: 'hare', label: 'Leaping Hare', flourish: 'berry-sprig' },
  { id: 'holly-bow', label: 'Holly & Bow', flourish: 'berry-sprig' },
];

/** Helper: 8-point Nordic Bethlehem star path centered at (cx, cy) */
function star8Path(cx: number, cy: number, outerR: number, diagR: number, innerR: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 16; i += 1) {
    const angle = (i * Math.PI) / 8 - Math.PI / 2;
    let r = innerR;
    if (i % 4 === 0) {
      r = outerR;
    } else if (i % 2 === 0) {
      r = diagR;
    }
    const x = +(cx + Math.cos(angle) * r).toFixed(2);
    const y = +(cy + Math.sin(angle) * r).toFixed(2);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x} ${y}`);
  }
  return `${pts.join(' ')} Z`;
}

/** Helper: small tiered Scandinavian pine tree */
function PineTree({
  cx,
  topY,
  height,
  width,
  fill,
}: {
  cx: number;
  topY: number;
  height: number;
  width: number;
  fill: string;
}) {
  const half = width / 2;
  const t1y = topY + height * 0.34;
  const t2y = topY + height * 0.62;
  const t3y = topY + height * 0.88;
  const baseY = topY + height;
  const trunkW = Math.max(2.2, width * 0.12);

  return (
    <g>
      <path
        d={[
          `M ${cx} ${topY}`,
          `Q ${cx + half * 0.25} ${topY + height * 0.2} ${cx + half * 0.56} ${t1y}`,
          `L ${cx + half * 0.22} ${t1y - height * 0.05}`,
          `Q ${cx + half * 0.52} ${topY + height * 0.48} ${cx + half * 0.82} ${t2y}`,
          `L ${cx + half * 0.36} ${t2y - height * 0.05}`,
          `Q ${cx + half * 0.72} ${topY + height * 0.76} ${cx + half} ${t3y}`,
          `L ${cx - half} ${t3y}`,
          `Q ${cx - half * 0.72} ${topY + height * 0.76} ${cx - half * 0.36} ${t2y - height * 0.05}`,
          `L ${cx - half * 0.82} ${t2y}`,
          `Q ${cx - half * 0.52} ${topY + height * 0.48} ${cx - half * 0.22} ${t1y - height * 0.05}`,
          `L ${cx - half * 0.56} ${t1y}`,
          `Q ${cx - half * 0.25} ${topY + height * 0.2} ${cx} ${topY}`,
          'Z',
        ].join(' ')}
        fill={fill}
      />
      <rect
        x={cx - trunkW / 2}
        y={t3y - 1}
        width={trunkW}
        height={baseY - t3y + 1}
        fill={fill}
      />
    </g>
  );
}

/** Helper: small 8-line crisp winter asterisk star */
function SparkleStar({
  cx,
  cy,
  r,
  stroke,
  strokeWidth = 1.4,
}: {
  cx: number;
  cy: number;
  r: number;
  stroke: string;
  strokeWidth?: number;
}) {
  const d = +(r * 0.68).toFixed(2);
  return (
    <g stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round">
      <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} />
      <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} />
      <line x1={cx - d} y1={cy - d} x2={cx + d} y2={cy + d} />
      <line x1={cx + d} y1={cy - d} x2={cx - d} y2={cy + d} />
    </g>
  );
}

/**
 * Renders any of the 12 Nordic folk-art holiday illustrations inside a normalized
 * 120 × 120 coordinate box using pure flat SVG primitives and explicit attributes.
 */
export function NordicMotif({
  motifId,
  palette,
}: {
  motifId: MotifId;
  palette: MotifPalette;
}) {
  const { ink, accent, earth, paper } = palette;

  switch (motifId) {
    case 'reindeer':
      return (
        <g>
          {/* Radiant Nordic star above */}
          <path d={star8Path(60, 17, 13, 8.5, 2.2)} fill={accent} />
          <circle cx={45} cy={13} r={1.2} fill={accent} />
          <circle cx={75} cy={13} r={1.2} fill={accent} />
          <circle cx={47} cy={24} r={1} fill={accent} />
          <circle cx={73} cy={24} r={1} fill={accent} />

          {/* Flanking evergreens */}
          <PineTree cx={20} topY={29} height={47} width={22} fill={ink} />
          <PineTree cx={102} topY={46} height={36} width={17} fill={ink} />

          {/* Branching antlers */}
          <g fill="none" stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M 73 43 C 70 35 64 29 56 26" />
            <path d="M 65 34 L 64 25" />
            <path d="M 60 29 L 53 31" />
            <path d="M 76 42 C 79 34 83 28 87 22" />
            <path d="M 81 33 L 89 30" />
            <path d="M 83 27 L 79 21" />
          </g>

          {/* Leaping reindeer silhouette */}
          <path
            d={[
              'M 71 45',
              'C 75 41 81 42 87 46',
              'C 90 48 90 51 86 52',
              'C 82 53 79 52 77 54',
              'C 75 59 75 66 73 72',
              'C 78 75 84 74 88 71',
              'C 91 69 94 72 91 76',
              'C 86 81 79 84 74 87',
              'C 71 89 69 87 71 84',
              'C 75 81 78 79 81 77',
              'C 75 78 70 78 65 77',
              'C 57 78 48 80 41 84',
              'C 33 90 26 98 20 105',
              'C 18 107 16 105 18 102',
              'C 23 95 28 89 32 84',
              'C 25 89 19 95 14 101',
              'C 11 103 9 101 12 97',
              'C 17 89 24 81 30 74',
              'C 28 70 28 65 32 61',
              'C 29 59 29 56 33 57',
              'C 37 58 40 60 44 61',
              'C 53 60 61 58 66 53',
              'C 68 50 69 47 71 45 Z',
            ].join(' ')}
            fill={ink}
          />
          {/* Ear & Eye */}
          <path d="M 70 46 C 65 44 63 47 67 49 Z" fill={ink} />
          <circle cx={81} cy={47.5} r={1.3} fill={paper} />

          {/* Folk-art white speckles on coat */}
          <circle cx={43} cy={66} r={1.3} fill={paper} />
          <circle cx={48} cy={65} r={1.5} fill={paper} />
          <circle cx={53} cy={66} r={1.3} fill={paper} />
          <circle cx={46} cy={70} r={1.2} fill={paper} />
          <circle cx={52} cy={70} r={1.4} fill={paper} />
          <circle cx={58} cy={68} r={1.3} fill={paper} />
          <circle cx={39} cy={69} r={1.1} fill={paper} />
          <circle cx={63} cy={65} r={1.1} fill={paper} />

          {/* Sweeping snow mound */}
          <path
            d="M 10 106 Q 58 91 110 105"
            fill="none"
            stroke={ink}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      );

    case 'nordic-star':
      return (
        <g>
          {/* Symmetrical top laurel/pine sprigs */}
          <g fill="none" stroke={ink} strokeWidth={1.6} strokeLinecap="round">
            <path d="M 55 19 Q 36 17 22 28" />
            <path d="M 48 18 L 43 13" />
            <path d="M 45 19 L 41 25" />
            <path d="M 38 20 L 33 15" />
            <path d="M 35 22 L 32 28" />
            <path d="M 29 24 L 24 20" />
            <path d="M 27 26 L 25 32" />

            <path d="M 65 19 Q 84 17 98 28" />
            <path d="M 72 18 L 77 13" />
            <path d="M 75 19 L 79 25" />
            <path d="M 82 20 L 87 15" />
            <path d="M 85 22 L 88 28" />
            <path d="M 91 24 L 96 20" />
            <path d="M 93 26 L 95 32" />
          </g>

          {/* Bold 8-pointed Bethlehem star */}
          <path d={star8Path(60, 68, 40, 27, 10.5)} fill={accent} />

          {/* Woodblock geometric cutout facets inside star */}
          <g stroke={paper} strokeWidth={1.6} strokeLinecap="round">
            <line x1={60} y1={39} x2={60} y2={97} />
            <line x1={31} y1={68} x2={89} y2={68} />
            <line x1={43} y1={51} x2={77} y2={85} />
            <line x1={77} y1={51} x2={43} y2={85} />
          </g>
          <path d={star8Path(60, 68, 12, 8.5, 4.2)} fill={paper} />
          <path d={star8Path(60, 68, 7.5, 5, 2.2)} fill={accent} />

          {/* Corner accent dots */}
          <circle cx={34} cy={43} r={2.2} fill={accent} />
          <circle cx={86} cy={43} r={2.2} fill={accent} />
          <circle cx={34} cy={93} r={2.2} fill={accent} />
          <circle cx={86} cy={93} r={2.2} fill={accent} />
        </g>
      );

    case 'robin':
      return (
        <g>
          {/* Curving winter berry branch */}
          <g fill="none" stroke={ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M 10 104 C 28 84 52 78 74 73 C 88 70 98 63 108 55" />
            <path d="M 26 89 C 22 79 18 72 13 68" strokeWidth={1.7} />
            <path d="M 43 81 C 48 87 54 91 61 93" strokeWidth={1.6} />
            <path d="M 79 71 C 85 77 92 81 98 81" strokeWidth={1.6} />
            <path d="M 94 64 C 95 57 98 52 103 48" strokeWidth={1.5} />
          </g>

          {/* Small leaves/buds on twigs */}
          <path d="M 20 79 C 15 78 13 73 18 73 C 22 73 23 77 20 79 Z" fill={ink} />
          <path d="M 52 87 C 56 83 61 85 59 89 C 57 92 53 91 52 87 Z" fill={ink} />

          {/* Robin legs */}
          <g stroke={ink} strokeWidth={1.6} strokeLinecap="round">
            <line x1={62} y1={67} x2={59} y2={76} />
            <line x1={69} y1={67} x2={68} y2={75} />
          </g>

          {/* Perching Robin */}
          {/* Tail */}
          <path d="M 44 61 L 24 72 L 28 76 L 48 67 Z" fill={ink} />
          {/* Main white lower belly & outline */}
          <path
            d="M 42 56 C 48 40 62 29 73 30 C 82 31 85 38 84 48 C 83 60 74 68 62 68 C 51 68 44 63 42 56 Z"
            fill={paper}
            stroke={ink}
            strokeWidth={1.8}
          />
          {/* Red robin breast */}
          <path
            d="M 65 40 C 73 37 81 38 83 45 C 84 55 77 63 67 64 C 63 59 61 47 65 40 Z"
            fill={accent}
          />
          {/* Dark head, cap & back */}
          <path
            d="M 42 57 C 46 43 58 30 71 29 C 78 29 82 33 83 37 C 76 37 70 40 66 47 C 61 54 53 60 42 57 Z"
            fill={ink}
          />
          {/* Beak */}
          <path d="M 82 35 L 91 34 L 83 39 Z" fill={ink} />
          {/* Eye */}
          <circle cx={75.5} cy={35} r={2} fill={paper} />
          <circle cx={76} cy={35} r={1} fill={ink} />
          {/* Folded wing detail */}
          <path
            d="M 45 56 C 52 50 61 47 67 48 C 63 55 55 60 44 60 Z"
            fill={ink}
          />
          <path
            d="M 48 56 C 54 53 60 51 64 51"
            fill="none"
            stroke={paper}
            strokeWidth={1.3}
            strokeLinecap="round"
          />

          {/* Bright winter berries */}
          <circle cx={14} cy={65} r={3.2} fill={accent} />
          <circle cx={10} cy={72} r={2.8} fill={accent} />
          <circle cx={18} cy={83} r={2.8} fill={accent} />
          <circle cx={62} cy={94} r={3} fill={accent} />
          <circle cx={88} cy={81} r={3.2} fill={accent} />
          <circle cx={96} cy={84} r={3} fill={accent} />
          <circle cx={102} cy={76} r={2.7} fill={accent} />
          <circle cx={105} cy={47} r={3} fill={accent} />
          <circle cx={110} cy={55} r={3.2} fill={accent} />
        </g>
      );

    case 'pine-forest':
      return (
        <g>
          {/* Accent Bethlehem star */}
          <path d={star8Path(60, 18, 12, 7.5, 2)} fill={accent} />

          {/* Falling winter snow dots */}
          <circle cx={36} cy={22} r={1.6} fill={ink} />
          <circle cx={84} cy={21} r={1.6} fill={ink} />
          <circle cx={46} cy={30} r={1.3} fill={ink} />
          <circle cx={76} cy={32} r={1.5} fill={ink} />
          <circle cx={26} cy={39} r={1.4} fill={ink} />
          <circle cx={93} cy={41} r={1.4} fill={ink} />
          <circle cx={82} cy={46} r={1.2} fill={ink} />
          <circle cx={38} cy={47} r={1.2} fill={ink} />

          {/* Trio of Scandinavian evergreens */}
          <PineTree cx={60} topY={32} height={68} width={44} fill={ink} />
          <PineTree cx={25} topY={56} height={45} width={28} fill={ink} />
          <PineTree cx={95} topY={58} height={43} width={26} fill={ink} />

          {/* Rolling snow hills */}
          <path
            d="M 10 105 Q 35 95 62 101"
            fill="none"
            stroke={ink}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <path
            d="M 46 105 Q 78 94 110 105"
            fill="none"
            stroke={ink}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </g>
      );

    case 'bauble':
      return (
        <g>
          {/* Pine bough across top */}
          <g fill="none" stroke={ink} strokeWidth={1.7} strokeLinecap="round">
            <path d="M 14 28 Q 38 14 60 15 Q 82 14 106 28" />
            <path d="M 24 23 L 18 15" />
            <path d="M 28 21 L 23 30" />
            <path d="M 35 18 L 30 10" />
            <path d="M 38 18 L 34 27" />
            <path d="M 47 16 L 43 9" />
            <path d="M 49 16 L 46 25" />
            <path d="M 73 16 L 77 9" />
            <path d="M 71 16 L 74 25" />
            <path d="M 85 18 L 90 10" />
            <path d="M 82 18 L 86 27" />
            <path d="M 96 23 L 102 15" />
            <path d="M 92 21 L 97 30" />
          </g>

          {/* Hanging string */}
          <line x1={60} y1={10} x2={60} y2={46} stroke={ink} strokeWidth={1.5} />

          {/* Tied ribbon bow */}
          <g fill="none" stroke={accent} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M 60 36 C 48 26 36 30 39 38 C 42 44 53 41 60 36 Z" />
            <path d="M 60 36 C 72 26 84 30 81 38 C 78 44 67 41 60 36 Z" />
            <path d="M 59 38 C 52 43 44 47 38 51" strokeWidth={1.9} />
            <path d="M 61 38 C 68 43 76 47 82 51" strokeWidth={1.9} />
          </g>
          <circle cx={60} cy={36} r={2.8} fill={accent} />

          {/* Ornament cap */}
          <rect x={54} y={46} width={12} height={6} rx={1.5} fill={ink} />

          {/* Teardrop bauble silhouette */}
          <path
            d={[
              'M 60 51',
              'C 77 51 87 62 87 75',
              'C 87 89 77 96 66 102',
              'C 62 104 61 108 60 112',
              'C 59 108 58 104 54 102',
              'C 43 96 33 89 33 75',
              'C 33 62 43 51 60 51 Z',
            ].join(' ')}
            fill={accent}
          />

          {/* Decorative bands & dots */}
          <path d="M 38 62 Q 60 65 82 62" fill="none" stroke={paper} strokeWidth={1.4} />
          <path d="M 39 90 Q 60 93 81 90" fill="none" stroke={paper} strokeWidth={1.4} />
          <circle cx={45} cy={58} r={1.3} fill={paper} />
          <circle cx={52.5} cy={57} r={1.3} fill={paper} />
          <circle cx={60} cy={56.5} r={1.3} fill={paper} />
          <circle cx={67.5} cy={57} r={1.3} fill={paper} />
          <circle cx={75} cy={58} r={1.3} fill={paper} />

          <circle cx={48} cy={95.5} r={1.3} fill={paper} />
          <circle cx={54} cy={97} r={1.3} fill={paper} />
          <circle cx={60} cy={97.5} r={1.3} fill={paper} />
          <circle cx={66} cy={97} r={1.3} fill={paper} />
          <circle cx={72} cy={95.5} r={1.3} fill={paper} />

          {/* Center snowflake motif on bauble */}
          <g stroke={paper} strokeWidth={1.5} strokeLinecap="round">
            <line x1={60} y1={65} x2={60} y2={87} />
            <line x1={49} y1={76} x2={71} y2={76} />
            <line x1={52} y1={68} x2={68} y2={84} />
            <line x1={68} y1={68} x2={52} y2={84} />
            <path d="M 57 68 L 60 70.5 L 63 68" fill="none" />
            <path d="M 57 84 L 60 81.5 L 63 84" fill="none" />
            <path d="M 52 73 L 54.5 76 L 52 79" fill="none" />
            <path d="M 68 73 L 65.5 76 L 68 79" fill="none" />
          </g>
        </g>
      );

    case 'fox':
      return (
        <g>
          {/* Twinkling winter sky */}
          <SparkleStar cx={42} cy={22} r={6.5} stroke={ink} strokeWidth={1.4} />
          <SparkleStar cx={96} cy={30} r={4.2} stroke={ink} strokeWidth={1.2} />
          <circle cx={27} cy={32} r={1.5} fill={ink} />
          <circle cx={64} cy={18} r={1.3} fill={ink} />
          <circle cx={85} cy={20} r={1.5} fill={ink} />
          <circle cx={102} cy={43} r={1.3} fill={ink} />
          <circle cx={22} cy={47} r={1.2} fill={ink} />

          {/* Flanking woodland sprigs */}
          <g fill="none" stroke={ink} strokeWidth={1.5} strokeLinecap="round">
            <path d="M 22 103 L 22 60" />
            <path d="M 22 92 L 13 85" />
            <path d="M 22 92 L 30 85" />
            <path d="M 22 82 L 13 74" />
            <path d="M 22 82 L 30 74" />
            <path d="M 22 72 L 15 65" />
            <path d="M 22 72 L 29 65" />

            <path d="M 98 103 L 98 66" />
            <path d="M 98 94 L 90 88" />
            <path d="M 98 94 L 106 88" />
            <path d="M 98 84 L 90 78" />
            <path d="M 98 84 L 106 78" />
            <path d="M 98 75 L 92 70" />
            <path d="M 98 75 L 104 70" />
          </g>

          {/* Fox ears */}
          <path d="M 55 46 L 49 32 L 62 40 Z" fill={accent} stroke={ink} strokeWidth={1.5} strokeLinejoin="round" />
          <path d="M 65 42 L 68 30 L 74 42 Z" fill={accent} stroke={ink} strokeWidth={1.5} strokeLinejoin="round" />
          <path d="M 51 35 L 49 32 L 54 34 Z" fill={ink} />
          <path d="M 67 34 L 68 30 L 70 34 Z" fill={ink} />

          {/* Seated fox body */}
          <path
            d={[
              'M 55 46',
              'C 45 58 38 75 40 93',
              'C 42 101 50 105 64 105',
              'C 76 105 84 101 86 96',
              'C 82 90 76 88 74 86',
              'C 74 74 75 63 77 54',
              'C 82 51 87 46 89 41',
              'C 84 40 78 41 73 41',
              'C 66 39 59 41 55 46 Z',
            ].join(' ')}
            fill={accent}
            stroke={ink}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />

          {/* White cheek & chest ruff */}
          <path
            d="M 88 42 C 84 49 77 53 71 54 C 66 63 66 76 70 88 L 76 88 C 74 75 75 63 77 54 C 82 51 87 46 88 42 Z"
            fill={paper}
          />
          <path
            d="M 68 54 C 75 53 82 49 88 42"
            fill="none"
            stroke={ink}
            strokeWidth={1.5}
            strokeLinecap="round"
          />

          {/* Nose & happy eye */}
          <circle cx={89} cy={41} r={2.2} fill={ink} />
          <path
            d="M 73 44 Q 76 42 78.5 44.5"
            fill="none"
            stroke={ink}
            strokeWidth={1.6}
            strokeLinecap="round"
          />

          {/* Curled bushy tail wrapping around front */}
          <path
            d={[
              'M 41 88',
              'C 44 103 65 107 86 99',
              'C 82 91 71 89 61 91',
              'C 52 93 45 92 41 88 Z',
            ].join(' ')}
            fill={accent}
            stroke={ink}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          {/* White zigzag tail tip */}
          <path
            d="M 67 90 L 72 95 L 68 103 C 75 103 82 101 86 99 C 82 92 75 89 67 90 Z"
            fill={paper}
            stroke={ink}
            strokeWidth={1.4}
            strokeLinejoin="round"
          />

          {/* Subtle white folk-art fur speckles */}
          <circle cx={53} cy={66} r={1.1} fill={paper} />
          <circle cx={49} cy={72} r={1.2} fill={paper} />
          <circle cx={55} cy={76} r={1.1} fill={paper} />
          <circle cx={48} cy={80} r={1} fill={paper} />
        </g>
      );

    case 'snowflake':
      return (
        <g>
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 60 60)`}>
              {/* Main arm */}
              <line
                x1={60}
                y1={60}
                x2={60}
                y2={20}
                stroke={ink}
                strokeWidth={2.3}
                strokeLinecap="round"
              />
              {/* Outer chevron */}
              <path
                d="M 52 33 L 60 26 L 68 33"
                fill="none"
                stroke={ink}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Middle chevron */}
              <path
                d="M 48 44 L 60 35 L 72 44"
                fill="none"
                stroke={ink}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Inner fork */}
              <path
                d="M 54 50 L 60 45 L 66 50"
                fill="none"
                stroke={ink}
                strokeWidth={1.7}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Accent berry tip */}
              <circle cx={60} cy={17} r={3.6} fill={accent} />
            </g>
          ))}
          <circle cx={60} cy={60} r={3.2} fill={ink} />
        </g>
      );

    case 'mushrooms':
      return (
        <g>
          {/* Berry sprig on the left */}
          <g fill="none" stroke={ink} strokeWidth={1.6} strokeLinecap="round">
            <path d="M 38 100 C 29 88 24 72 22 54" />
            <path d="M 28 82 L 18 76" />
            <path d="M 25 69 L 17 65" />
            <path d="M 31 90 L 38 82" />
          </g>
          <circle cx={21} cy={52} r={3.1} fill={accent} />
          <circle cx={16} cy={64} r={2.8} fill={accent} />
          <circle cx={29} cy={65} r={2.6} fill={accent} />
          <circle cx={16} cy={76} r={3} fill={accent} />
          <circle cx={38} cy={80} r={2.7} fill={accent} />

          {/* Small grass & leaf tufts around base */}
          <g fill="none" stroke={ink} strokeWidth={1.5} strokeLinecap="round">
            <path d="M 28 102 Q 24 91 17 87" />
            <path d="M 33 102 Q 35 90 42 87" />
            <path d="M 99 102 Q 103 92 108 87" />
            <path d="M 94 102 Q 102 96 108 96" />
          </g>

          {/* Tall mushroom stem */}
          <path
            d="M 56 61 C 57 76 54 89 52 101 C 59 104 68 104 75 101 C 72 89 70 76 71 61 Z"
            fill={paper}
            stroke={ink}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {/* Subtle stem texture lines */}
          <line x1={60} y1={67} x2={59} y2={95} stroke={ink} strokeWidth={1.1} strokeLinecap="round" />
          <line x1={67} y1={72} x2={68} y2={97} stroke={ink} strokeWidth={1.1} strokeLinecap="round" />

          {/* Tall mushroom underside gills */}
          <ellipse cx={63.5} cy={60.5} rx={26} ry={5} fill={paper} stroke={ink} strokeWidth={1.5} />

          {/* Tall mushroom cap */}
          <path
            d="M 34 59 C 35 37 50 26 63.5 26 C 77 26 92 37 93 59 C 78 63 49 63 34 59 Z"
            fill={accent}
            stroke={ink}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {/* White folk-art polka dots on tall cap */}
          <circle cx={50} cy={43} r={3.1} fill={paper} />
          <circle cx={63} cy={35} r={3.4} fill={paper} />
          <circle cx={77} cy={42} r={3} fill={paper} />
          <circle cx={43} cy={53} r={2.3} fill={paper} />
          <circle cx={59} cy={50} r={2.8} fill={paper} />
          <circle cx={72} cy={53} r={2.6} fill={paper} />
          <circle cx={84} cy={52} r={2.2} fill={paper} />

          {/* Small companion mushroom stem */}
          <path
            d="M 85 82 C 85 90 83 96 82 101 C 86 103 92 103 96 101 C 95 96 93 90 93 82 Z"
            fill={paper}
            stroke={ink}
            strokeWidth={1.7}
            strokeLinejoin="round"
          />
          {/* Small mushroom cap */}
          <path
            d="M 75 82 C 76 70 83 65 89 65 C 95 65 102 70 103 82 C 95 85 83 85 75 82 Z"
            fill={accent}
            stroke={ink}
            strokeWidth={1.7}
            strokeLinejoin="round"
          />
          <circle cx={84} cy={74} r={2} fill={paper} />
          <circle cx={93} cy={72} r={2.2} fill={paper} />
          <circle cx={96} cy={79} r={1.6} fill={paper} />
          <circle cx={81} cy={79} r={1.5} fill={paper} />

          {/* Groundline */}
          <path d="M 18 103 Q 62 100 106 103" fill="none" stroke={ink} strokeWidth={1.4} strokeLinecap="round" />
        </g>
      );

    case 'pinecones':
      return (
        <g>
          {/* Sweeping pine bough and needles */}
          <g fill="none" stroke={ink} strokeWidth={1.8} strokeLinecap="round">
            <path d="M 18 40 C 42 32 68 25 96 18" strokeWidth={2.2} />
            {/* Needle fans */}
            <path d="M 32 35 L 22 25" />
            <path d="M 38 33 L 30 20" />
            <path d="M 46 30 L 40 17" />
            <path d="M 55 28 L 51 15" />
            <path d="M 65 25 L 62 13" />
            <path d="M 76 23 L 75 12" />
            <path d="M 86 20 L 89 11" />
            <path d="M 92 20 L 102 22" />
            <path d="M 82 23 L 98 32" />
            <path d="M 74 26 L 92 40" />
            <path d="M 66 28 L 82 44" />
            <path d="M 30 37 L 19 52" />
            <path d="M 36 37 L 26 57" />
            <path d="M 42 36 L 34 61" />
          </g>

          {/* Berry twig branching left */}
          <g fill="none" stroke={ink} strokeWidth={1.6} strokeLinecap="round">
            <path d="M 45 33 C 34 44 25 53 16 61" />
            <path d="M 34 45 L 22 46" />
          </g>
          <circle cx={19} cy={46} r={3.2} fill={accent} />
          <circle cx={15} cy={59} r={3.1} fill={accent} />
          <circle cx={24} cy={63} r={2.8} fill={accent} />
          <circle cx={34} cy={54} r={2.8} fill={accent} />

          {/* Large Pinecone (right) */}
          <g transform="translate(74, 72) rotate(14)">
            <ellipse cx={0} cy={0} rx={16} ry={21} fill={earth} />
            <g fill={earth} stroke={paper} strokeWidth={1.3}>
              <path d="M -8 -16 Q 0 -11 8 -16" />
              <path d="M -13 -10 Q -6 -4 0 -10 Q 6 -4 13 -10" />
              <path d="M -15 -3 Q -8 4 0 -3 Q 8 4 15 -3" />
              <path d="M -15 4 Q -8 11 0 4 Q 8 11 15 4" />
              <path d="M -13 11 Q -6 17 0 11 Q 6 17 13 11" />
              <path d="M -8 17 Q 0 21 8 17" />
            </g>
          </g>

          {/* Small Pinecone (lower left) */}
          <g transform="translate(41, 88) rotate(-14)">
            <ellipse cx={0} cy={0} rx={11.5} ry={15} fill={earth} />
            <g fill={earth} stroke={paper} strokeWidth={1.2}>
              <path d="M -6 -11 Q 0 -7 6 -11" />
              <path d="M -10 -5 Q -4 0 0 -5 Q 4 0 10 -5" />
              <path d="M -11 1 Q -5 6 0 1 Q 5 6 11 1" />
              <path d="M -9 7 Q -4 12 0 7 Q 4 12 9 7" />
              <path d="M -5 12 Q 0 15 5 12" />
            </g>
          </g>
        </g>
      );

    case 'cabin':
      return (
        <g>
          {/* Guiding winter star */}
          <path d={star8Path(45, 22, 11.5, 7, 2)} fill={accent} />

          {/* Chimney smoke curl */}
          <path
            d="M 74 44 C 72 36 80 32 82 24 C 84 19 80 15 77 13"
            fill="none"
            stroke={ink}
            strokeWidth={1.5}
            strokeLinecap="round"
          />

          {/* Flanking pine trees */}
          <PineTree cx={21} topY={46} height={54} width={25} fill={ink} />
          <PineTree cx={99} topY={42} height={58} width={26} fill={ink} />

          {/* Chimney */}
          <rect x={71} y={45} width={7} height={16} fill={ink} />

          {/* Cabin dark walls */}
          <path d="M 38 69 L 60 52 L 82 69 L 82 96 L 38 96 Z" fill={ink} />

          {/* Snow-covered gable roof */}
          <path
            d="M 31 71 L 60 47 L 89 71 L 84 74 L 60 54 L 36 74 Z"
            fill={paper}
            stroke={ink}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />

          {/* Glowing cabin windows & door */}
          {/* Loft window */}
          <rect x={56} y={62} width={8} height={8} fill={paper} />
          <line x1={60} y1={62} x2={60} y2={70} stroke={ink} strokeWidth={1.1} />
          <line x1={56} y1={66} x2={64} y2={66} stroke={ink} strokeWidth={1.1} />

          {/* Left window */}
          <rect x={44} y={76} width={10} height={11} fill={paper} />
          <line x1={49} y1={76} x2={49} y2={87} stroke={ink} strokeWidth={1.1} />
          <line x1={44} y1={81.5} x2={54} y2={81.5} stroke={ink} strokeWidth={1.1} />

          {/* Right window */}
          <rect x={66} y={76} width={10} height={11} fill={paper} />
          <line x1={71} y1={76} x2={71} y2={87} stroke={ink} strokeWidth={1.1} />
          <line x1={66} y1={81.5} x2={76} y2={81.5} stroke={ink} strokeWidth={1.1} />

          {/* Snowy hill ground */}
          <path
            d="M 10 105 Q 60 90 110 105"
            fill="none"
            stroke={ink}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <path
            d="M 34 97 Q 60 93 86 97"
            fill="none"
            stroke={paper}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </g>
      );

    case 'hare':
      return (
        <g>
          {/* Starry winter sky */}
          <SparkleStar cx={76} cy={22} r={7} stroke={ink} strokeWidth={1.5} />
          <circle cx={26} cy={24} r={1.6} fill={ink} />
          <circle cx={40} cy={17} r={1.3} fill={ink} />
          <circle cx={56} cy={26} r={1.5} fill={ink} />
          <circle cx={93} cy={29} r={1.6} fill={ink} />
          <circle cx={102} cy={41} r={1.3} fill={ink} />
          <circle cx={20} cy={38} r={1.3} fill={ink} />

          {/* Leaping Nordic Hare */}
          {/* Long swept ears */}
          <path
            d="M 73 48 C 65 40 53 35 44 34 C 48 40 59 45 70 51 Z"
            fill={ink}
          />
          <path
            d="M 75 46 C 68 37 59 30 50 28 C 54 34 63 40 73 48 Z"
            fill={ink}
          />
          {/* Hare body, head, legs & tail */}
          <path
            d={[
              'M 72 47',
              'C 80 46 88 50 91 56',
              'C 92 60 88 63 83 64',
              'C 80 65 78 67 78 70',
              'C 85 73 94 74 102 74',
              'C 105 74 105 78 101 79',
              'C 91 80 82 79 74 77',
              'C 64 78 54 78 44 82',
              'C 35 86 27 91 20 96',
              'C 17 98 15 95 18 92',
              'C 23 87 28 82 32 78',
              'C 25 81 19 86 14 91',
              'C 11 93 9 90 12 87',
              'C 18 80 26 73 33 68',
              'C 31 64 33 58 39 56',
              'C 49 52 62 50 72 47 Z',
            ].join(' ')}
            fill={ink}
          />
          {/* Fluffy tail */}
          <circle cx={33} cy={61} r={4.2} fill={ink} />
          {/* Eye */}
          <circle cx={82} cy={54} r={1.6} fill={paper} />
          {/* Folk-art speckles */}
          <circle cx={46} cy={63} r={1.3} fill={paper} />
          <circle cx={52} cy={61} r={1.5} fill={paper} />
          <circle cx={58} cy={62} r={1.3} fill={paper} />
          <circle cx={49} cy={68} r={1.2} fill={paper} />
          <circle cx={56} cy={67} r={1.4} fill={paper} />
          <circle cx={63} cy={65} r={1.2} fill={paper} />

          {/* Curving winter berry sprig underneath */}
          <g fill="none" stroke={ink} strokeWidth={1.6} strokeLinecap="round">
            <path d="M 38 102 Q 66 91 96 96" />
            <path d="M 52 97 L 48 90" />
            <path d="M 66 94 L 63 87" />
            <path d="M 79 94 L 83 87" />
            <path d="M 72 95 L 76 102" />
          </g>
          <circle cx={47} cy={89} r={2.8} fill={accent} />
          <circle cx={63} cy={86} r={3} fill={accent} />
          <circle cx={84} cy={86} r={3} fill={accent} />
          <circle cx={77} cy={103} r={2.8} fill={accent} />
          <circle cx={98} cy={96} r={3} fill={accent} />
        </g>
      );

    case 'holly-bow':
      return (
        <g>
          {/* Left serrated holly leaf */}
          <path
            d={[
              'M 57 54',
              'C 45 53 33 48 25 38',
              'Q 31 35 28 24',
              'Q 39 29 44 21',
              'Q 49 32 58 37',
              'Q 56 46 57 54 Z',
            ].join(' ')}
            fill={ink}
          />
          <path
            d="M 54 50 Q 43 40 31 28"
            fill="none"
            stroke={paper}
            strokeWidth={1.4}
            strokeLinecap="round"
          />

          {/* Right serrated holly leaf */}
          <path
            d={[
              'M 63 54',
              'C 75 53 87 48 95 38',
              'Q 89 35 92 24',
              'Q 81 29 76 21',
              'Q 71 32 62 37',
              'Q 64 46 63 54 Z',
            ].join(' ')}
            fill={ink}
          />
          <path
            d="M 66 50 Q 77 40 89 28"
            fill="none"
            stroke={paper}
            strokeWidth={1.4}
            strokeLinecap="round"
          />

          {/* Trio of holly berries */}
          <circle cx={60} cy={52} r={4.6} fill={accent} stroke={paper} strokeWidth={1.2} />
          <circle cx={54} cy={58} r={4.6} fill={accent} stroke={paper} strokeWidth={1.2} />
          <circle cx={66} cy={58} r={4.6} fill={accent} stroke={paper} strokeWidth={1.2} />
          <circle cx={58.6} cy={50.6} r={1.1} fill={paper} />
          <circle cx={52.6} cy={56.6} r={1.1} fill={paper} />
          <circle cx={64.6} cy={56.6} r={1.1} fill={paper} />

          {/* Flowing ribbon bow */}
          <g fill="none" stroke={accent} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M 58 69 C 38 56 22 65 26 78 C 30 89 48 82 58 72" />
            <path d="M 62 69 C 82 56 98 65 94 78 C 90 89 72 82 62 72" />
          </g>
          {/* Ribbon tails */}
          <path
            d="M 56 72 C 49 85 43 96 36 104 L 43 105 L 46 109 C 52 98 56 87 60 75 Z"
            fill={accent}
          />
          <path
            d="M 64 72 C 71 85 77 96 84 104 L 77 105 L 74 109 C 68 98 64 87 60 75 Z"
            fill={accent}
          />
          {/* Center bow knot */}
          <ellipse cx={60} cy={71} rx={5.2} ry={4.6} fill={accent} stroke={paper} strokeWidth={1.2} />
        </g>
      );
  }
}

/**
 * Renders the delicate Nordic folk-art bottom flourish centered inside a 120 × 20 space.
 */
export function TagBottomFlourish({
  variant,
  palette,
}: {
  variant: 'berry-sprig' | 'heart-sprigs';
  palette: MotifPalette;
}) {
  const { ink, accent } = palette;

  if (variant === 'heart-sprigs') {
    return (
      <g>
        {/* Center folk heart */}
        <path
          d="M 60 16.5 C 55 12.2 51.5 9.2 51.5 6.4 C 51.5 4.2 53.3 2.8 55.4 2.8 C 57.2 2.8 58.9 3.8 60 5.4 C 61.1 3.8 62.8 2.8 64.6 2.8 C 66.7 2.8 68.5 4.2 68.5 6.4 C 68.5 9.2 65 12.2 60 16.5 Z"
          fill={accent}
        />
        {/* Left mini pine sprig */}
        <g fill="none" stroke={ink} strokeWidth={1.35} strokeLinecap="round">
          <path d="M 46 11 Q 36 10 27 5" />
          <path d="M 41 10.5 L 38 6.5" />
          <path d="M 39 11 L 36 14.5" />
          <path d="M 34 8.5 L 32 4.5" />
          <path d="M 33 9 L 30 12.5" />
          {/* Right mini pine sprig */}
          <path d="M 74 11 Q 84 10 93 5" />
          <path d="M 79 10.5 L 82 6.5" />
          <path d="M 81 11 L 84 14.5" />
          <path d="M 86 8.5 L 88 4.5" />
          <path d="M 87 9 L 90 12.5" />
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Arching winter berry sprig */}
      <g fill="none" stroke={ink} strokeWidth={1.35} strokeLinecap="round">
        <path d="M 34 13 Q 60 8 84 10" />
        <path d="M 48 11 L 44 6" />
        <path d="M 59 9.5 L 63 5" />
        <path d="M 71 9.5 L 75 5.5" />
        <path d="M 65 10 L 69 14.5" />
      </g>
      <circle cx={43} cy={5.5} r={2.2} fill={accent} />
      <circle cx={64} cy={4.5} r={2.3} fill={accent} />
      <circle cx={76} cy={5} r={2.2} fill={accent} />
      <circle cx={70} cy={15} r={2.1} fill={accent} />
      <circle cx={85.5} cy={10} r={2.3} fill={accent} />
    </g>
  );
}
