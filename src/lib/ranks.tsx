import { useId } from 'react';

import type { RankTier } from '@/api/types';

import { faDigits } from './format';

/** Visual description of a rank tier (ring colours, metallic material, and top crest), matching titan-front/src/utils/ranks.tsx. */
export interface RankVisual {
  id: string;
  name: string;
  faName: string;
  pts: string;
  desc: string;
  from: string;
  to: string;
  glow: string;
  ornament: string;
}

interface TierMaterial {
  faName: string;
  spec: string;
  light: string;
  mid: string;
  dark: string;
  deep: string;
  gemLight: string;
  gemDark: string;
  glow: string;
}

const TIER_MATERIALS: Record<string, TierMaterial> = {
  bronze: {
    faName: 'برنز',
    spec: '#ffe3c4',
    light: '#e89b5c',
    mid: '#b5632a',
    dark: '#693210',
    deep: '#331404',
    gemLight: '#ffc58a',
    gemDark: '#d46b1f',
    glow: 'rgba(232, 155, 92, 0.58)',
  },
  silver: {
    faName: 'نقره',
    spec: '#ffffff',
    light: '#e8f0f8',
    mid: '#9fb0c4',
    dark: '#516073',
    deep: '#232c38',
    gemLight: '#b8f3ff',
    gemDark: '#2ea8d9',
    glow: 'rgba(195, 222, 248, 0.62)',
  },
  gold: {
    faName: 'طلا',
    spec: '#fffbe0',
    light: '#ffe169',
    mid: '#dfa022',
    dark: '#8c5308',
    deep: '#422300',
    gemLight: '#ff857a',
    gemDark: '#b81824',
    glow: 'rgba(255, 210, 76, 0.68)',
  },
  platinum: {
    faName: 'پلاتینیوم',
    spec: '#fbf7ff',
    light: '#debfff',
    mid: '#9b63f8',
    dark: '#4d1fa3',
    deep: '#20084d',
    gemLight: '#9cfbff',
    gemDark: '#6b4dff',
    glow: 'rgba(174, 118, 255, 0.72)',
  },
  titan: {
    faName: 'تایتان',
    spec: '#ffe5dc',
    light: '#ff5545',
    mid: '#c81919',
    dark: '#470509',
    deep: '#1a0204',
    gemLight: '#ffbe6b',
    gemDark: '#ff2419',
    glow: 'rgba(255, 52, 38, 0.85)',
  },
};

const getMaterial = (r: RankVisual): TierMaterial =>
  TIER_MATERIALS[r.id] ?? {
    faName: r.faName || r.name,
    spec: '#ffffff',
    light: r.from,
    mid: r.from,
    dark: r.to,
    deep: '#1a080c',
    gemLight: '#ffffff',
    gemDark: r.from,
    glow: r.glow,
  };

export const RANKS: RankVisual[] = [
  {
    id: 'bronze',
    name: 'Bronze',
    faName: 'برنز',
    pts: '۰ امتیاز',
    desc: 'تولد یک جنگجو در میدان',
    from: TIER_MATERIALS.bronze.light,
    to: TIER_MATERIALS.bronze.dark,
    glow: TIER_MATERIALS.bronze.glow,
    ornament: 'lozenge',
  },
  {
    id: 'silver',
    name: 'Silver',
    faName: 'نقره',
    pts: '+۱,۵۰۰ امتیاز',
    desc: 'خروج از سایه‌ها و شکار رقبا',
    from: TIER_MATERIALS.silver.light,
    to: TIER_MATERIALS.silver.dark,
    glow: TIER_MATERIALS.silver.glow,
    ornament: 'star',
  },
  {
    id: 'gold',
    name: 'Gold',
    faName: 'طلا',
    pts: '+۵,۰۰۰ امتیاز',
    desc: 'کابوس حریفان؛ درخشش در اوج',
    from: TIER_MATERIALS.gold.light,
    to: TIER_MATERIALS.gold.dark,
    glow: TIER_MATERIALS.gold.glow,
    ornament: 'crown',
  },
  {
    id: 'platinum',
    name: 'Platinum',
    faName: 'پلاتینیوم',
    pts: '+۱۰,۰۰۰ امتیاز',
    desc: 'ارباب بی‌نقص مسابقات؛ تشنه‌ی جاودانگی',
    from: TIER_MATERIALS.platinum.light,
    to: TIER_MATERIALS.platinum.dark,
    glow: TIER_MATERIALS.platinum.glow,
    ornament: 'gem',
  },
  {
    id: 'titan',
    name: 'Titan',
    faName: 'تایتان',
    pts: '+۲۰,۰۰۰ امتیاز',
    desc: 'خدای بی‌رقیب میدان؛ اسطوره تایتان‌ها',
    from: TIER_MATERIALS.titan.light,
    to: TIER_MATERIALS.titan.dark,
    glow: TIER_MATERIALS.titan.glow,
    ornament: 'titan',
  },
];

const RANK_MIN_POINTS = [0, 1500, 5000, 10000, 20000];

export const rankFromApi = (tier: RankTier): RankVisual => {
  const mat = TIER_MATERIALS[tier.slug];
  return {
    id: tier.slug,
    name: tier.name,
    faName: mat?.faName ?? tier.name,
    pts: tier.minPoints ? `+${faDigits(tier.minPoints.toLocaleString('en-US'))} امتیاز` : '۰ امتیاز',
    desc: tier.description,
    from: mat?.light ?? tier.colorFrom,
    to: mat?.dark ?? tier.colorTo,
    glow: mat?.glow ?? tier.glow,
    ornament: tier.ornament,
  };
};

export const getTierByScore = (score: number): RankVisual => {
  for (let i = RANK_MIN_POINTS.length - 1; i > 0; i--) {
    if (score >= RANK_MIN_POINTS[i]) return RANKS[i];
  }
  return RANKS[0];
};

export const getRankProgress = (score: number) => {
  const index = RANKS.indexOf(getTierByScore(score));
  const next = RANKS[index + 1] ?? null;
  if (!next) return { next, progress: 1, remaining: 0 };
  const from = RANK_MIN_POINTS[index];
  const to = RANK_MIN_POINTS[index + 1];
  return { next, progress: (score - from) / (to - from), remaining: to - score };
};

export const getOrnamentSVG = (kind: string, uid = '', idPrefix = '') => {
  const main = `url(#ornMain-${idPrefix}${uid})`;
  const light = `url(#ornLight-${idPrefix}${uid})`;
  const dark = `url(#ornDark-${idPrefix}${uid})`;
  const gem = `url(#ornGem-${idPrefix}${uid})`;

  if (kind === 'lozenge') {
    return (
      <>
        <path d="M9 24 L15.5 18 L22 22.5 L28.5 18 L35 24 L31.5 27.2 L22 24.5 L12.5 27.2 Z" fill={dark} stroke="rgba(0,0,0,.55)" strokeWidth=".7" />
        <path d="M10.5 23.2 L16.2 18.8 L22 22.2 L27.8 18.8 L33.5 23.2 L22 21 Z" fill={light} stroke="none" />
        <path d="M22 3.5 L29.2 15.5 L22 27.5 L14.8 15.5 Z" fill={main} stroke="rgba(0,0,0,.6)" strokeWidth=".8" />
        <path d="M22 3.5 L22 15.5 L14.8 15.5 Z" fill={light} stroke="none" />
        <path d="M22 15.5 L29.2 15.5 L22 27.5 Z" fill={dark} stroke="none" opacity=".82" />
        <path d="M14.8 15.5 H29.2 M22 3.5 V27.5" stroke="rgba(255,240,220,.45)" strokeWidth=".55" fill="none" />
        <path d="M22 10.2 L25.2 15.5 L22 20.8 L18.8 15.5 Z" fill={gem} stroke="rgba(255,255,255,.65)" strokeWidth=".5" />
      </>
    );
  }

  if (kind === 'star') {
    return (
      <>
        <path d="M5.5 22.5 L13.5 17.5 L22 23.5 L30.5 17.5 L38.5 22.5 L33.5 26.8 L22 24.4 L10.5 26.8 Z" fill={dark} stroke="rgba(0,0,0,.55)" strokeWidth=".7" />
        <path d="M6.8 22 L14 18.2 L22 22.6 L30 18.2 L37.2 22 L33 24.2 L22 22.8 L11 24.2 Z" fill={light} stroke="none" />
        <path
          d="M22 2.2 L25.4 10.6 L34.5 11.1 L27.4 16.9 L29.7 25.8 L22 20.8 L14.3 25.8 L16.6 16.9 L9.5 11.1 L18.6 10.6 Z"
          fill={main}
          stroke="rgba(15,25,40,.65)"
          strokeWidth=".8"
          strokeLinejoin="round"
        />
        <path d="M22 2.2 L22 14.5 L18.6 10.6 Z" fill="#ffffff" opacity=".85" stroke="none" />
        <path d="M34.5 11.1 L22 14.5 L25.4 10.6 Z" fill="#ffffff" opacity=".65" stroke="none" />
        <path d="M29.7 25.8 L22 14.5 L27.4 16.9 Z" fill={dark} opacity=".7" stroke="none" />
        <path d="M14.3 25.8 L22 14.5 L22 20.8 Z" fill={dark} opacity=".75" stroke="none" />
        <path d="M9.5 11.1 L22 14.5 L16.6 16.9 Z" fill={dark} opacity=".55" stroke="none" />
        <circle cx="22" cy="14.6" r="2.9" fill={gem} stroke="#ffffff" strokeWidth=".65" />
      </>
    );
  }

  if (kind === 'crown') {
    return (
      <>
        <path d="M8.5 23 L6 11.5 L14.5 16.5 L22 5 L29.5 16.5 L38 11.5 L35.5 23 Z" fill={dark} stroke="rgba(0,0,0,.6)" strokeWidth=".8" strokeLinejoin="round" />
        <path
          d="M8.2 23.2 L4.8 10.8 L13.4 16.8 L16.8 8.4 L22 14.8 L27.2 8.4 L30.6 16.8 L39.2 10.8 L35.8 23.2 Z"
          fill={main}
          stroke="rgba(50,24,0,.65)"
          strokeWidth=".75"
          strokeLinejoin="round"
        />
        <path d="M22 2.6 L26.2 13.8 L22 22.5 L17.8 13.8 Z" fill={light} stroke="rgba(60,30,0,.55)" strokeWidth=".65" />
        <path d="M22 2.6 L26.2 13.8 L22 22.5 Z" fill={main} stroke="none" opacity=".8" />
        <circle cx="4.8" cy="10.2" r="1.45" fill={light} stroke="rgba(60,30,0,.55)" strokeWidth=".5" />
        <circle cx="39.2" cy="10.2" r="1.45" fill={light} stroke="rgba(60,30,0,.55)" strokeWidth=".5" />
        <circle cx="22" cy="2.5" r="1.75" fill="#fffdf0" stroke="rgba(60,30,0,.55)" strokeWidth=".5" />
        <path d="M7.6 22.4 Q22 19.6 36.4 22.4 L35.2 26.8 Q22 24.2 8.8 26.8 Z" fill={main} stroke="rgba(45,20,0,.7)" strokeWidth=".75" />
        <path d="M8.5 23.1 Q22 20.6 35.5 23.1" fill="none" stroke="#fffbe0" strokeWidth=".75" opacity=".85" />
        <path d="M22 13.6 L24.6 17.6 L22 21.6 L19.4 17.6 Z" fill={gem} stroke="#fff6d6" strokeWidth=".6" />
        <circle cx="13.4" cy="23.8" r="1.25" fill={gem} stroke="#fff6d6" strokeWidth=".45" />
        <circle cx="30.6" cy="23.8" r="1.25" fill={gem} stroke="#fff6d6" strokeWidth=".45" />
      </>
    );
  }

  if (kind === 'gem') {
    return (
      <>
        <path d="M6.5 23.5 L14 19.5 L22 24.5 L30 19.5 L37.5 23.5 L33 27.2 L22 25 L11 27.2 Z" fill={dark} stroke="rgba(18,4,45,.7)" strokeWidth=".75" />
        <path d="M7.5 11.5 L13.5 14.5 L14.5 23.5 L9.2 21.5 Z" fill={main} stroke="rgba(20,5,55,.65)" strokeWidth=".65" />
        <path d="M7.5 11.5 L13.5 14.5 L11.2 18.2 Z" fill={light} stroke="none" />
        <path d="M36.5 11.5 L30.5 14.5 L29.5 23.5 L34.8 21.5 Z" fill={main} stroke="rgba(20,5,55,.65)" strokeWidth=".65" />
        <path d="M36.5 11.5 L30.5 14.5 L32.8 18.2 Z" fill={light} stroke="none" />
        <path d="M17.2 4.2 H26.8 L31.6 11.4 L22 27.6 L12.4 11.4 Z" fill={main} stroke="rgba(20,4,50,.7)" strokeWidth=".8" strokeLinejoin="round" />
        <path d="M17.2 4.2 H26.8 L28.6 8.6 H15.4 Z" fill="#ffffff" opacity=".55" stroke="none" />
        <path d="M12.4 11.4 L17.2 4.2 L18.5 11.4 L22 27.6 Z" fill={light} opacity=".62" stroke="none" />
        <path d="M31.6 11.4 L26.8 4.2 L25.5 11.4 L22 27.6 Z" fill={dark} opacity=".65" stroke="none" />
        <path d="M12.4 11.4 H31.6 M17.2 4.2 L18.5 11.4 L22 27.6 M26.8 4.2 L25.5 11.4 L22 27.6" fill="none" stroke="rgba(255,255,255,.68)" strokeWidth=".55" />
        <path d="M22 8.8 L25 13.5 L22 19.5 L19 13.5 Z" fill={gem} opacity=".9" stroke="#ffffff" strokeWidth=".45" />
      </>
    );
  }

  if (kind === 'titan') {
    return (
      <>
        <defs>
          <filter id={`titanGlow-${idPrefix}${uid}`} x="-150%" y="-150%" width="400%" height="400%">
            <feGaussianBlur stdDeviation="1.05" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M15.5 18.5 C9 19.5 2.2 15.2 1.2 7.5 C0.8 4.2 3 1.6 6.2 2.4 C4.2 4.4 4.2 7.5 6.4 10 C8.8 12.6 12.6 13.6 16.2 13.2 Z"
          fill={dark}
          stroke="rgba(0,0,0,.75)"
          strokeWidth=".75"
        />
        <path
          d="M28.5 18.5 C35 19.5 41.8 15.2 42.8 7.5 C43.2 4.2 41 1.6 37.8 2.4 C39.8 4.4 39.8 7.5 37.6 10 C35.2 12.6 31.4 13.6 27.8 13.2 Z"
          fill={dark}
          stroke="rgba(0,0,0,.75)"
          strokeWidth=".75"
        />
        <path d="M5.4 2.7 C3.4 4.8 3.6 8.2 6.2 11 C8.6 13.5 12.4 14.6 15.6 14.5" fill="none" stroke={gem} strokeWidth="1.05" strokeLinecap="round" />
        <path d="M38.6 2.7 C40.6 4.8 40.4 8.2 37.8 11 C35.4 13.5 31.6 14.6 28.4 14.5" fill="none" stroke={gem} strokeWidth="1.05" strokeLinecap="round" />
        <path
          d="M22 7.2 L29.6 11.2 L31.2 18.4 L27.4 25.4 L22 28.6 L16.6 25.4 L12.8 18.4 L14.4 11.2 Z"
          fill={dark}
          stroke="rgba(0,0,0,.85)"
          strokeWidth=".85"
          strokeLinejoin="round"
        />
        <path d="M22 7.2 L29.2 11.4 L26.6 16.2 L22 14.2 L17.4 16.2 L14.8 11.4 Z" fill={main} stroke="none" />
        <path d="M13.3 18.2 L17.2 20.6 L18.6 25.6 L16.4 24.8 Z" fill={main} opacity=".85" stroke="none" />
        <path d="M30.7 18.2 L26.8 20.6 L25.4 25.6 L27.6 24.8 Z" fill={main} opacity=".85" stroke="none" />
        <path d="M22 7.4 V15.5" stroke={light} strokeWidth=".85" strokeLinecap="round" />
        <path d="M22 9.4 L24.1 12.4 L22 15.2 L19.9 12.4 Z" fill={gem} stroke="#fff3e6" strokeWidth=".45" />
        <g className="rank-eye-blink" filter={`url(#titanGlow-${idPrefix}${uid})`}>
          <path d="M14.6 16.8 L20.4 19.6 L16.4 21.1 Z" fill="#ff2a1f" stroke="none" />
          <path d="M15.8 18.0 L19.5 19.5 L16.8 20.4 Z" fill="#fff2e6" stroke="none" />
        </g>
        <g className="rank-eye-blink e2" filter={`url(#titanGlow-${idPrefix}${uid})`}>
          <path d="M29.4 16.8 L23.6 19.6 L27.6 21.1 Z" fill="#ff2a1f" stroke="none" />
          <path d="M28.2 18.0 L24.5 19.5 L27.2 20.4 Z" fill="#fff2e6" stroke="none" />
        </g>
        <path d="M19.6 23.8 L22 25.2 L24.4 23.8 M20.4 25.8 L22 26.7 L23.6 25.8" stroke={light} strokeWidth=".65" fill="none" strokeLinecap="round" opacity=".8" />
      </>
    );
  }

  return <path d="M22 3.5 L29.2 15.5 L22 27.5 L14.8 15.5 Z" fill={main} />;
};

export const getRingSVG = (r: RankVisual, uid = '') => {
  const mat = getMaterial(r);
  const gid = `${r.id}${uid}`;
  const gradMain = `url(#ringMain-${gid})`;
  const gradBevel = `url(#ringBevel-${gid})`;
  const gradDark = `url(#ringDark-${gid})`;
  const gradGem = `url(#ringGem-${gid})`;

  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id={`ringMain-${gid}`} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor={mat.spec} />
          <stop offset="0.24" stopColor={mat.light} />
          <stop offset="0.62" stopColor={mat.mid} />
          <stop offset="1" stopColor={mat.dark} />
        </linearGradient>
        <linearGradient id={`ringBevel-${gid}`} x1="0.85" y1="0" x2="0.15" y2="1">
          <stop offset="0" stopColor={mat.dark} />
          <stop offset="0.48" stopColor={mat.spec} />
          <stop offset="1" stopColor={mat.deep} />
        </linearGradient>
        <linearGradient id={`ringDark-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mat.mid} />
          <stop offset="0.5" stopColor={mat.dark} />
          <stop offset="1" stopColor={mat.deep} />
        </linearGradient>
        <radialGradient id={`ringGem-${gid}`} cx="0.38" cy="0.32" r="0.68">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.38" stopColor={mat.gemLight} />
          <stop offset="1" stopColor={mat.gemDark} />
        </radialGradient>
      </defs>

      {r.id === 'bronze' && (
        <g stroke="rgba(0,0,0,.55)" strokeWidth=".7" strokeLinejoin="round">
          <path d="M4.2 38 L0.6 50 L4.2 62 L7.8 58.5 L5.4 50 L7.8 41.5 Z" fill={gradMain} />
          <path d="M95.8 38 L99.4 50 L95.8 62 L92.2 58.5 L94.6 50 L92.2 41.5 Z" fill={gradMain} />
        </g>
      )}

      {r.id === 'silver' && (
        <g stroke="rgba(12,20,32,.6)" strokeWidth=".7" strokeLinejoin="round">
          <path d="M6.5 31 L-1.4 44 L2.2 47.5 L-0.8 55.5 L6.2 65 L8.6 59.5 L5.2 50 L8.6 38 Z" fill={gradDark} />
          <path d="M5.8 33.5 L0.2 44.2 L4.2 48 L1.2 55 L5.8 62.2 L4.4 50 Z" fill={gradMain} stroke="none" />
          <path d="M93.5 31 L101.4 44 L97.8 47.5 L100.8 55.5 L93.8 65 L91.4 59.5 L94.8 50 L91.4 38 Z" fill={gradDark} />
          <path d="M94.2 33.5 L99.8 44.2 L95.8 48 L98.8 55 L94.2 62.2 L95.6 50 Z" fill={gradMain} stroke="none" />
        </g>
      )}

      {r.id === 'gold' && (
        <g stroke="rgba(45,22,0,.6)" strokeWidth=".7" strokeLinejoin="round">
          <path d="M8.5 26 L-2.2 35.5 L2.5 41.5 L-3 48.5 L2.2 54.5 L-0.8 61.5 L8.2 69 L9.8 61 L5.8 50 L9.8 36 Z" fill={gradDark} />
          <path d="M7.6 28.5 L-0.4 36 L4.4 41.8 L-0.8 48.5 L4.2 54.2 L1.4 60.5 L7.4 66.2 L5.2 50 Z" fill={gradMain} stroke="none" />
          <path d="M91.5 26 L102.2 35.5 L97.5 41.5 L103 48.5 L97.8 54.5 L100.8 61.5 L91.8 69 L90.2 61 L94.2 50 L90.2 36 Z" fill={gradDark} />
          <path d="M92.4 28.5 L100.4 36 L95.6 41.8 L100.8 48.5 L95.8 54.2 L98.6 60.5 L92.6 66.2 L94.8 50 Z" fill={gradMain} stroke="none" />
        </g>
      )}

      {r.id === 'platinum' && (
        <g stroke="rgba(22,6,56,.68)" strokeWidth=".7" strokeLinejoin="round">
          <path d="M9.5 23 L-2.8 33 L2.6 41 L-3.8 50 L2.6 59 L-1.6 66.5 L9.2 72.5 L9.8 62 L5.4 50 L9.8 35 Z" fill={gradDark} />
          <path d="M8.4 25.5 L-0.8 33.6 L4.5 41.2 L-1.5 50 L4.5 58.8 L0.6 65.5 L8.2 70 L5.0 50 Z" fill={gradMain} stroke="none" />
          <path d="M-5.5 45 L-2.4 41.5 L-1.2 46 L-4.2 49 Z" fill={gradGem} stroke="rgba(255,255,255,.55)" strokeWidth=".45" />
          <path d="M90.5 23 L102.8 33 L97.4 41 L103.8 50 L97.4 59 L101.6 66.5 L90.8 72.5 L90.2 62 L94.6 50 L90.2 35 Z" fill={gradDark} />
          <path d="M91.6 25.5 L100.8 33.6 L95.5 41.2 L101.5 50 L95.5 58.8 L99.4 65.5 L91.8 70 L95.0 50 Z" fill={gradMain} stroke="none" />
          <path d="M105.5 45 L102.4 41.5 L101.2 46 L104.2 49 Z" fill={gradGem} stroke="rgba(255,255,255,.55)" strokeWidth=".45" />
        </g>
      )}

      {r.id === 'titan' && (
        <g stroke="rgba(0,0,0,.8)" strokeWidth=".75" strokeLinejoin="round">
          <path
            d="M11 19 L-4.5 28.5 L1.5 37.5 L-5.8 46.5 L0.8 53.5 L-4.2 62.5 L3.2 67.5 L10.5 76 L11.2 64 L5.5 50 L11.2 33 Z"
            fill={gradDark}
          />
          <path
            d="M9.5 22 L-2.2 29.2 L3.4 37.8 L-3.4 46.5 L2.8 53.2 L-1.8 61.8 L9.4 72.5 L5.2 50 Z"
            fill={gradMain}
            stroke="none"
          />
          <path d="M-2.2 29.2 L3.4 37.8 M-3.4 46.5 L2.8 53.2" stroke={mat.gemLight} strokeWidth=".85" strokeLinecap="round" />
          <path
            d="M89 19 L104.5 28.5 L98.5 37.5 L105.8 46.5 L99.2 53.5 L104.2 62.5 L96.8 67.5 L89.5 76 L88.8 64 L94.5 50 L88.8 33 Z"
            fill={gradDark}
          />
          <path
            d="M90.5 22 L102.2 29.2 L96.6 37.8 L103.4 46.5 L97.2 53.2 L101.8 61.8 L90.6 72.5 L94.8 50 Z"
            fill={gradMain}
            stroke="none"
          />
          <path d="M102.2 29.2 L96.6 37.8 M103.4 46.5 L97.2 53.2" stroke={mat.gemLight} strokeWidth=".85" strokeLinecap="round" />
        </g>
      )}

      <circle cx="50" cy="50" r="48.4" fill="none" stroke="rgba(0,0,0,.62)" strokeWidth="1.3" />
      <circle cx="50" cy="50" r="44.8" fill="none" stroke={gradMain} strokeWidth="6.2" />
      <circle cx="50" cy="50" r="47.6" fill="none" stroke={gradBevel} strokeWidth="1.15" opacity=".92" />
      <circle
        cx="50"
        cy="50"
        r="44.8"
        fill="none"
        stroke={r.id === 'titan' ? mat.gemLight : 'rgba(255,255,255,.26)'}
        strokeWidth={r.id === 'titan' ? '0.95' : '0.75'}
        strokeDasharray={r.id === 'bronze' ? '3 19.4' : r.id === 'silver' ? '8 10.7' : '1.6 9.6'}
        opacity={r.id === 'titan' ? '.7' : '.65'}
      />
      <circle cx="50" cy="50" r="41.6" fill="none" stroke={gradBevel} strokeWidth="1.3" />
      <circle cx="50" cy="50" r="40.3" fill="none" stroke="rgba(0,0,0,.65)" strokeWidth="1.1" />

      <g fill={mat.spec} stroke="rgba(0,0,0,.55)" strokeWidth=".45">
        <circle cx="18.2" cy="18.2" r="1.35" />
        <circle cx="81.8" cy="18.2" r="1.35" />
        <circle cx="18.2" cy="81.8" r="1.35" />
        <circle cx="81.8" cy="81.8" r="1.35" />
      </g>

      <g className="rank-frame-sweep">
        <circle
          cx="50"
          cy="50"
          r="45.2"
          fill="none"
          stroke="#ffffff"
          strokeOpacity=".92"
          strokeWidth="2.1"
          strokeDasharray="14 270"
          strokeLinecap="round"
        />
        <circle
          cx="50"
          cy="50"
          r="45.2"
          fill="none"
          stroke={mat.spec}
          strokeOpacity=".38"
          strokeWidth="1.6"
          strokeDasharray="22 262"
          strokeLinecap="round"
          transform="rotate(-12 50 50)"
        />
      </g>

      <g className="rank-frame-sweep2">
        <circle
          cx="50"
          cy="50"
          r="44.4"
          fill="none"
          stroke={mat.gemLight}
          strokeOpacity=".82"
          strokeWidth="1.8"
          strokeDasharray="8 272"
          strokeLinecap="round"
        />
      </g>

      {r.id === 'bronze' && (
        <g>
          <path d="M40.5 93 L50 99 L59.5 93 L56.5 89.6 L50 93.2 L43.5 89.6 Z" fill={gradMain} stroke="rgba(0,0,0,.6)" strokeWidth=".7" />
          <circle cx="50" cy="94.2" r="1.8" fill={gradGem} stroke="#fff2e0" strokeWidth=".45" />
        </g>
      )}

      {r.id === 'silver' && (
        <g>
          <path d="M38.5 92.5 L50 99.8 L61.5 92.5 L58 88.8 L50 93.2 L42 88.8 Z" fill={gradMain} stroke="rgba(12,20,32,.65)" strokeWidth=".7" />
          <path d="M50 90.8 L52.8 94.4 L50 98 L47.2 94.4 Z" fill={gradGem} stroke="#ffffff" strokeWidth=".5" />
        </g>
      )}

      {r.id === 'gold' && (
        <g>
          <path d="M36.5 91.5 L43 97.5 L50 100.8 L57 97.5 L63.5 91.5 L59.5 88.4 L50 93.4 L40.5 88.4 Z" fill={gradMain} stroke="rgba(45,22,0,.68)" strokeWidth=".75" />
          <path d="M50 90.4 L53.2 94.8 L50 99.2 L46.8 94.8 Z" fill={gradGem} stroke="#fff8dc" strokeWidth=".55" />
        </g>
      )}

      {r.id === 'platinum' && (
        <g>
          <path d="M35.5 91 L43 98 L50 101.8 L57 98 L64.5 91 L60.2 88 L50 93.2 L39.8 88 Z" fill={gradDark} stroke="rgba(20,5,55,.75)" strokeWidth=".75" />
          <path d="M38 91.2 L50 99.8 L62 91.2 L50 93.8 Z" fill={gradMain} stroke="none" />
          <path d="M50 89.6 L53.6 94.8 L50 100.2 L46.4 94.8 Z" fill={gradGem} stroke="#ffffff" strokeWidth=".55" />
        </g>
      )}

      {r.id === 'titan' && (
        <g>
          <path
            d="M33.5 89.5 L39.5 99.5 L44.5 96.8 L50 103.2 L55.5 96.8 L60.5 99.5 L66.5 89.5 L61.2 87.5 L50 93.4 L38.8 87.5 Z"
            fill={gradDark}
            stroke="rgba(0,0,0,.85)"
            strokeWidth=".8"
            strokeLinejoin="round"
          />
          <path d="M36.5 90.2 L40.5 97.4 L45.2 95.2 L50 101 L54.8 95.2 L59.5 97.4 L63.5 90.2 L50 94 Z" fill={gradMain} stroke="none" />
          <path d="M50 89.4 L53.6 95 L50 100.8 L46.4 95 Z" fill={gradGem} stroke="#fff2e6" strokeWidth=".55" />
        </g>
      )}

      <g className="frame-sparkles">
        <circle className="rank-spark s1" cx="50" cy="2.6" r="1.5" fill="#fff" />
        <circle className="rank-spark s2" cx="95.5" cy="63" r="1.3" fill={mat.spec} />
        <circle className="rank-spark s3" cx="12" cy="79" r="1.4" fill="#fff" />
        <circle className="rank-spark s4" cx="84" cy="17" r="1.15" fill={mat.spec} />
      </g>
    </svg>
  );
};

export const getOrnamentSVGWrapper = (r: RankVisual, uid = '') => {
  const mat = getMaterial(r);
  const gid = `${r.id}${uid}`;

  return (
    <svg width="38" height="30" viewBox="0 0 44 34" overflow="visible" aria-hidden="true">
      <defs>
        <linearGradient id={`ornMain-${gid}`} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor={mat.spec} />
          <stop offset="0.32" stopColor={mat.light} />
          <stop offset="1" stopColor={mat.dark} />
        </linearGradient>
        <linearGradient id={`ornLight-${gid}`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor={mat.spec} />
          <stop offset="1" stopColor={mat.mid} />
        </linearGradient>
        <linearGradient id={`ornDark-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mat.mid} />
          <stop offset="0.55" stopColor={mat.dark} />
          <stop offset="1" stopColor={mat.deep} />
        </linearGradient>
        <radialGradient id={`ornGem-${gid}`} cx="0.38" cy="0.35" r="0.65">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.4" stopColor={mat.gemLight} />
          <stop offset="1" stopColor={mat.gemDark} />
        </radialGradient>
      </defs>
      <g transform="translate(0, 1)">{getOrnamentSVG(r.ornament, uid, r.id)}</g>
    </svg>
  );
};

const AVATAR_PALETTE = {
  bg: ['#36200a', '#7a4c12'],
  shell: ['#fff6e2', '#d6b67a'],
  accent: '#ffc23d',
  suit: '#1f1305',
};

/**
 * Default picture for users without an upload: the website's gold visored esports helmet
 * (titan-front/src/components/Icons.tsx Avatar), its visor and gear picked by ``seed``.
 */
export function DefaultAvatar({ seed = 5 }: { seed?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const s = Math.abs(seed | 0);
  const { bg, shell, accent, suit } = AVATAR_PALETTE;
  const visor = (s * 7 + 1) % 3;
  const gear = (s * 5 + 2) % 4;
  const id = (name: string) => `av${name}${uid}`;
  const url = (name: string) => `url(#${id(name)})`;

  return (
    <svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id={id('bg')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={bg[1]} />
          <stop offset="1" stopColor={bg[0]} />
        </linearGradient>
        <radialGradient id={id('glow')} cx="0.5" cy="0.42" r="0.5">
          <stop offset="0" stopColor={accent} stopOpacity="0.55" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('shell')} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={shell[0]} />
          <stop offset="1" stopColor={shell[1]} />
        </linearGradient>
        <linearGradient id={id('visor')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor={accent} />
          <stop offset="1" stopColor={accent} stopOpacity="0.75" />
        </linearGradient>
      </defs>

      <rect width="40" height="40" fill={url('bg')} />
      <path d="M-4 30 30-4M4 42 42 4M14 48 48 14" stroke="#fff" strokeOpacity="0.06" strokeWidth="3" />
      <circle cx="20" cy="17" r="17" fill={url('glow')} />

      <path d="M3.5 41c0-8.5 7-13.5 16.5-13.5S36.5 32.5 36.5 41z" fill={suit} />
      <path d="M3.5 41c0-8.5 7-13.5 16.5-13.5S36.5 32.5 36.5 41" fill="none" stroke={accent} strokeOpacity="0.55" strokeWidth="0.9" />
      <path d="M20 32.6l2.2 2.2-2.2 2.2-2.2-2.2z" fill={accent} />
      <rect x="16.6" y="24.5" width="6.8" height="4.5" rx="1.6" fill={shell[1]} />

      {gear === 3 && <path d="M8.6 20.5a11.4 11.4 0 0 1 22.8 0" fill="none" stroke={suit} strokeWidth="2.2" />}

      <path d="M10.4 18.6a9.6 9.6 0 0 1 19.2 0v4a5.2 5.2 0 0 1-5.2 5.2h-8.8a5.2 5.2 0 0 1-5.2-5.2z" fill={url('shell')} />
      <path d="M13.6 12.6a7.6 7.6 0 0 1 6.4-3.2" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.3" strokeLinecap="round" />

      {visor === 0 && (
        <>
          <rect x="11" y="16.4" width="18" height="7.4" rx="3.7" fill={accent} opacity="0.35" />
          <rect x="12" y="17.1" width="16" height="6" rx="3" fill={url('visor')} />
        </>
      )}
      {visor === 1 && (
        <>
          <path d="M11.6 17h16.8l-3.3 7h-10.2z" fill={accent} opacity="0.35" transform="translate(0 -.4) scale(1 1.04)" />
          <path d="M12.4 17.3h15.2l-3 6.1h-9.2z" fill={url('visor')} />
        </>
      )}
      {visor === 2 && (
        <>
          <rect x="11.6" y="17.6" width="16.8" height="5.4" rx="2.7" fill="#0d0d12" opacity="0.85" />
          <rect x="13.2" y="18.8" width="5.6" height="3" rx="1.5" fill={url('visor')} />
          <rect x="21.2" y="18.8" width="5.6" height="3" rx="1.5" fill={url('visor')} />
        </>
      )}
      <path d="M14.4 18.6h4" stroke="#fff" strokeOpacity="0.8" strokeWidth="0.9" strokeLinecap="round" />

      {gear === 0 && (
        <>
          <path d="M24.6 9.9l2.4-4.4" stroke={shell[1]} strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="27.2" cy="5.2" r="1.6" fill={accent} />
        </>
      )}
      {gear === 1 && <path d="M17.6 9.6 20 4.6l2.4 5" fill={accent} />}
      {gear === 2 && (
        <>
          <rect x="8.4" y="17.2" width="2.6" height="6.4" rx="1.3" fill={shell[1]} />
          <rect x="29" y="17.2" width="2.6" height="6.4" rx="1.3" fill={shell[1]} />
          <circle cx="9.7" cy="20.4" r="0.8" fill={accent} />
          <circle cx="30.3" cy="20.4" r="0.8" fill={accent} />
        </>
      )}
      {gear === 3 && (
        <>
          <rect x="7.4" y="17.6" width="3.6" height="7.2" rx="1.8" fill={suit} />
          <rect x="29" y="17.6" width="3.6" height="7.2" rx="1.8" fill={suit} />
          <rect x="8.4" y="19.4" width="1.6" height="3.6" rx="0.8" fill={accent} />
          <rect x="30" y="19.4" width="1.6" height="3.6" rx="0.8" fill={accent} />
        </>
      )}
    </svg>
  );
}
