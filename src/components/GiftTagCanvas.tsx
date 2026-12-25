import React from 'react';
import type {
  HostTier,
  MotifId,
  MotifMode,
  PaperConfig,
  TagLayoutId,
  ThemeId,
  ThemeOption,
} from '../types/print';
import {
  NORDIC_MOTIFS,
  NordicMotif,
  TagBottomFlourish,
  type MotifPalette,
} from './NordicMotifs';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white monochrome for low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#525252]'],
  },
  {
    id: 'nordic-crimson',
    name: 'Nordic Crimson',
    description: 'Classic red & charcoal folk art on crisp white',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#B91C1C]', 'bg-[#171717]'],
  },
  {
    id: 'evergreen-gold',
    name: 'Evergreen & Gold',
    description: 'Deep forest pine green with antique gold accents',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1B4332]', 'bg-[#B6892E]'],
  },
  {
    id: 'kraft-berry',
    name: 'Warm Kraft & Berry',
    description: 'Soft kraft card tint with espresso ink & holly berry',
    isPro: true,
    swatchClasses: ['bg-[#F5EDE0]', 'bg-[#A61E22]', 'bg-[#2B2118]'],
  },
];

interface TagThemePalette {
  sheetFill: string;
  tagFill: string;
  cutLine: string;
  eyeletStroke: string;
  writingLine: string;
  labelFill: string;
  textFill: string;
  greetingFill: string;
  motif: MotifPalette;
  greetingFont: string;
  nameFont: string;
  labelFont: string;
}

const THEME_PALETTES: Record<ThemeId, TagThemePalette> = {
  'ink-saver': {
    sheetFill: '#FFFFFF',
    tagFill: '#FFFFFF',
    cutLine: '#4A4A4A',
    eyeletStroke: '#111111',
    writingLine: '#383838',
    labelFill: '#555555',
    textFill: '#111111',
    greetingFill: '#111111',
    motif: {
      ink: '#111111',
      accent: '#424242',
      earth: '#292929',
      paper: '#FFFFFF',
      subtle: '#666666',
    },
    greetingFont: '"Times", Georgia, serif',
    nameFont: '"Helvetica", Arial, sans-serif',
    labelFont: '"Times", Georgia, serif',
  },
  'nordic-crimson': {
    sheetFill: '#FFFFFF',
    tagFill: '#FFFFFF',
    cutLine: '#3B3B3B',
    eyeletStroke: '#B91C1C',
    writingLine: '#2B2B2B',
    labelFill: '#6B2121',
    textFill: '#171717',
    greetingFill: '#B91C1C',
    motif: {
      ink: '#171717',
      accent: '#B91C1C',
      earth: '#4A2B1B',
      paper: '#FFFFFF',
      subtle: '#525252',
    },
    greetingFont: '"Times", Georgia, serif',
    nameFont: '"Helvetica", Arial, sans-serif',
    labelFont: '"Times", Georgia, serif',
  },
  'evergreen-gold': {
    sheetFill: '#FFFFFF',
    tagFill: '#FFFFFF',
    cutLine: '#3B5949',
    eyeletStroke: '#B6892E',
    writingLine: '#2D4F3E',
    labelFill: '#6F5826',
    textFill: '#153427',
    greetingFill: '#1B4332',
    motif: {
      ink: '#1B4332',
      accent: '#B6892E',
      earth: '#2D5A43',
      paper: '#FFFFFF',
      subtle: '#4D6B5B',
    },
    greetingFont: '"Times", Georgia, serif',
    nameFont: '"Helvetica", Arial, sans-serif',
    labelFont: '"Times", Georgia, serif',
  },
  'kraft-berry': {
    sheetFill: '#FFFFFF',
    tagFill: '#F5EDE0',
    cutLine: '#6E5A47',
    eyeletStroke: '#A61E22',
    writingLine: '#5A4634',
    labelFill: '#7A2A24',
    textFill: '#2B2118',
    greetingFill: '#A61E22',
    motif: {
      ink: '#2B2118',
      accent: '#A61E22',
      earth: '#5C3A21',
      paper: '#F5EDE0',
      subtle: '#6E5A47',
    },
    greetingFont: '"Times", Georgia, serif',
    nameFont: '"Helvetica", Arial, sans-serif',
    labelFont: '"Times", Georgia, serif',
  },
};

/**
 * Builds a softly rounded chamfered gift-tag outline matching traditional Nordic luggage tags.
 */
function buildChamferedTagPath(w: number, h: number): string {
  const c = +(w * 0.25).toFixed(2); // top chamfer width
  const ch = +(w * 0.27).toFixed(2); // top chamfer drop
  const r = 6; // bottom corner radius
  const tr = 4.5; // chamfer shoulder softening

  return [
    `M ${(c + tr).toFixed(2)} 0`,
    `L ${(w - c - tr).toFixed(2)} 0`,
    `Q ${(w - c).toFixed(2)} 0 ${(w - c + tr * 0.72).toFixed(2)} ${(tr * 0.76).toFixed(2)}`,
    `L ${(w - tr * 0.72).toFixed(2)} ${(ch - tr * 0.76).toFixed(2)}`,
    `Q ${w.toFixed(2)} ${ch.toFixed(2)} ${w.toFixed(2)} ${(ch + tr).toFixed(2)}`,
    `L ${w.toFixed(2)} ${(h - r).toFixed(2)}`,
    `Q ${w.toFixed(2)} ${h.toFixed(2)} ${(w - r).toFixed(2)} ${h.toFixed(2)}`,
    `L ${r.toFixed(2)} ${h.toFixed(2)}`,
    `Q 0 ${h.toFixed(2)} 0 ${(h - r).toFixed(2)}`,
    `L 0 ${(ch + tr).toFixed(2)}`,
    `Q 0 ${ch.toFixed(2)} ${(tr * 0.72).toFixed(2)} ${(ch - tr * 0.76).toFixed(2)}`,
    `L ${(c - tr * 0.72).toFixed(2)} ${(tr * 0.76).toFixed(2)}`,
    `Q ${c.toFixed(2)} 0 ${(c + tr).toFixed(2)} 0`,
    'Z',
  ].join(' ');
}

function clampSingleLine(text: string, maxChars: number): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) {
    return trimmed;
  }
  return `${trimmed.slice(0, maxChars - 1).trimEnd()}…`;
}

export function parseRecipientLines(rawList: string, slotCount: number): string[] {
  const lines = rawList.split(/\r?\n/).map((line) => line.trim());
  const slots: string[] = [];
  for (let i = 0; i < slotCount; i += 1) {
    slots.push(lines[i] ?? '');
  }
  return slots;
}

export interface GiftTagCanvasProps {
  layout: TagLayoutId;
  motifMode: MotifMode;
  singleMotifId: MotifId;
  greeting: string;
  fromName: string;
  recipientList: string;
  showCutLines: boolean;
  showHolePunch: boolean;
  showToFromLabels: boolean;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function GiftTagCanvas({
  layout,
  motifMode,
  singleMotifId,
  greeting,
  fromName,
  recipientList,
  showCutLines,
  showHolePunch,
  showToFromLabels,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: GiftTagCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;

  const isLarge = layout === '8-up';
  const cols = 4;
  const rows = isLarge ? 2 : 3;
  const slotCount = cols * rows;

  const gapX = 12;
  const gapY = isLarge ? 20 : 14;
  const tagW = (innerW - gapX * (cols - 1)) / cols;
  const maxAvailableTagH = (innerH - gapY * (rows - 1)) / rows;
  const tagH = isLarge
    ? Math.min(maxAvailableTagH, tagW * 2.38)
    : maxAvailableTagH;

  // Center the grid vertically inside the 36pt safe box (especially helpful for 8-up)
  const totalGridH = tagH * rows + gapY * (rows - 1);
  const startY = innerY + (innerH - totalGridH) / 2;

  const tagPath = buildChamferedTagPath(tagW, tagH);
  const recipientSlots = parseRecipientLines(recipientList, slotCount);
  const cleanGreeting = clampSingleLine(greeting, 24);
  const cleanFrom = clampSingleLine(fromName, showToFromLabels ? 16 : 20);

  const selectedSingleMotif =
    NORDIC_MOTIFS.find((m) => m.id === singleMotifId) ?? NORDIC_MOTIFS[0];

  const tags = Array.from({ length: slotCount }, (_, idx) => {
    const motifDef =
      motifMode === 'single'
        ? selectedSingleMotif
        : NORDIC_MOTIFS[idx % NORDIC_MOTIFS.length];

    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = innerX + col * (tagW + gapX);
    const y = startY + row * (tagH + gapY);

    const toText = clampSingleLine(
      recipientSlots[idx] ?? '',
      showToFromLabels ? 17 : 21
    );

    return {
      idx,
      x,
      y,
      motifId: motifDef.id,
      flourish: motifDef.flourish,
      toText,
    };
  });

  // Internal tag proportions
  const holeY = isLarge ? 20 : 17.5;
  const holeR = isLarge ? 6.4 : 5.8;
  const lineMarginX = 12.5;
  const lineStartX = lineMarginX;
  const lineEndX = tagW - lineMarginX;

  const flourishH = isLarge ? 16 : 14;
  const flourishY = tagH - flourishH - (isLarge ? 12 : 9.5);
  const line2Y = flourishY - (isLarge ? 16 : 11.5);
  const line1Y = line2Y - (isLarge ? 26 : 19.5);

  const hasGreeting = cleanGreeting.length > 0;
  const greetingY = line1Y - (isLarge ? 23 : 16.5);

  // Compute generous illustration art box between hole punch and writing/greeting zone
  const artTop = holeY + holeR + (isLarge ? 10 : 6);
  const artBottom = hasGreeting ? greetingY - (isLarge ? 12 : 9) : line1Y - (isLarge ? 16 : 11);
  const artAvailH = Math.max(70, artBottom - artTop);
  const artAvailW = tagW - 12;
  const artSize = Math.min(artAvailW, artAvailH);
  const artScale = artSize / 120;
  const artOffsetX = (tagW - artSize) / 2;
  const artOffsetY = artTop + (artAvailH - artSize) / 2;

  const flourishScale = (tagW - 22) / 120;
  const flourishOffsetX = (tagW - 120 * flourishScale) / 2;

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  return (
    <div
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={`Christmas Gift Tag Sheet - ${slotCount} tags on ${paper.shortLabel}`}
      >
        {/* Clean flat paper sheet background */}
        <rect
          x={0}
          y={0}
          width={widthPt}
          height={heightPt}
          fill={palette.sheetFill}
        />

        {/* Gift Tag Grid */}
        {tags.map((tag) => {
          const toTextX = showToFromLabels ? lineStartX + 15.5 : tagW / 2;
          const fromTextX = showToFromLabels ? lineStartX + 24 : tagW / 2;
          const textAnchor = showToFromLabels ? 'start' : 'middle';
          const nameFontSize = isLarge ? 9.5 : 8.5;
          const labelFontSize = isLarge ? 8 : 7.2;

          return (
            <g
              key={tag.idx}
              transform={`translate(${tag.x.toFixed(2)}, ${tag.y.toFixed(2)})`}
            >
              {/* Tag surface fill */}
              <path d={tagPath} fill={palette.tagFill} stroke="none" />

              {/* Dashed Cut Outline */}
              {showCutLines ? (
                <path
                  d={tagPath}
                  fill="none"
                  stroke={palette.cutLine}
                  strokeWidth={0.95}
                  strokeDasharray="3.2 2.4"
                />
              ) : null}

              {/* Top Center Hole-Punch Eyelet Ring */}
              {showHolePunch ? (
                <g>
                  <circle
                    cx={tagW / 2}
                    cy={holeY}
                    r={holeR}
                    fill={palette.sheetFill}
                    stroke={palette.eyeletStroke}
                    strokeWidth={2.5}
                  />
                </g>
              ) : null}

              {/* Scaled Nordic Folk-Art Vector Illustration */}
              <g
                transform={`translate(${artOffsetX.toFixed(2)}, ${artOffsetY.toFixed(2)}) scale(${artScale.toFixed(4)})`}
              >
                <NordicMotif motifId={tag.motifId} palette={palette.motif} />
              </g>

              {/* Optional Short Holiday Greeting */}
              {hasGreeting ? (
                <text
                  x={tagW / 2}
                  y={greetingY}
                  fill={palette.greetingFill}
                  fontFamily={palette.greetingFont}
                  fontSize={isLarge ? 9.5 : 8.4}
                  fontWeight={700}
                  letterSpacing={0.25}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {cleanGreeting}
                </text>
              ) : null}

              {/* Writing Line 1 (To / Recipient) */}
              <line
                x1={lineStartX}
                y1={line1Y}
                x2={lineEndX}
                y2={line1Y}
                stroke={palette.writingLine}
                strokeWidth={0.85}
                strokeLinecap="round"
              />
              {showToFromLabels ? (
                <text
                  x={lineStartX}
                  y={line1Y - 3.5}
                  fill={palette.labelFill}
                  fontFamily={palette.labelFont}
                  fontSize={labelFontSize}
                  fontStyle="italic"
                  dominantBaseline="alphabetic"
                >
                  To:
                </text>
              ) : null}
              {tag.toText ? (
                <text
                  x={toTextX}
                  y={line1Y - 3.5}
                  fill={palette.textFill}
                  fontFamily={palette.nameFont}
                  fontSize={nameFontSize}
                  fontWeight={600}
                  textAnchor={textAnchor}
                  dominantBaseline="alphabetic"
                >
                  {tag.toText}
                </text>
              ) : null}

              {/* Writing Line 2 (From / Sender) */}
              <line
                x1={lineStartX}
                y1={line2Y}
                x2={lineEndX}
                y2={line2Y}
                stroke={palette.writingLine}
                strokeWidth={0.85}
                strokeLinecap="round"
              />
              {showToFromLabels ? (
                <text
                  x={lineStartX}
                  y={line2Y - 3.5}
                  fill={palette.labelFill}
                  fontFamily={palette.labelFont}
                  fontSize={labelFontSize}
                  fontStyle="italic"
                  dominantBaseline="alphabetic"
                >
                  From:
                </text>
              ) : null}
              {cleanFrom ? (
                <text
                  x={fromTextX}
                  y={line2Y - 3.5}
                  fill={palette.textFill}
                  fontFamily={palette.nameFont}
                  fontSize={nameFontSize}
                  fontWeight={400}
                  textAnchor={textAnchor}
                  dominantBaseline="alphabetic"
                >
                  {cleanFrom}
                </text>
              ) : null}

              {/* Alternating Bottom Nordic Botanical Flourish */}
              <g
                transform={`translate(${flourishOffsetX.toFixed(2)}, ${flourishY.toFixed(2)}) scale(${flourishScale.toFixed(4)})`}
              >
                <TagBottomFlourish
                  variant={tag.flourish}
                  palette={palette.motif}
                />
              </g>
            </g>
          );
        })}

        {/* Conditional Free-Tier Footer Credit (Free theme + Free tier ONLY) */}
        {showFreeWatermark ? (
          <text
            x={widthPt / 2}
            y={heightPt - 15}
            fill="#94A3B8"
            fontFamily='"Helvetica", Arial, sans-serif'
            fontSize={7.5}
            fontWeight={400}
            letterSpacing={0.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}
      </svg>
    </div>
  );
}
