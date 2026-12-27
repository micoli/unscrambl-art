import type { ReactNode } from 'react'

const BERRY = '#f0608f'
const PEACH = '#ffb84d'
const MINT = '#5cc4a0'
const SKY = '#6fb1f2'
const LILAC = '#a980e6'

const grid = (side: number, gap: number, colours: readonly string[]) => {
  const step = 20 / side
  return colours.map((colour, index) => (
    <rect
      key={index}
      x={2 + (index % side) * step + gap / 2}
      y={2 + Math.floor(index / side) * step + gap / 2}
      width={step - gap}
      height={step - gap}
      rx={step * 0.25}
      fill={colour}
    />
  ))
}

const DRAWINGS = {
  classic: grid(2, 1.6, [BERRY, PEACH, MINT, LILAC]),
  large: grid(4, 1, [
    ...[BERRY, BERRY, PEACH, PEACH],
    ...[BERRY, LILAC, LILAC, PEACH],
    ...[MINT, LILAC, LILAC, SKY],
    ...[MINT, MINT, SKY, SKY],
  ]),
  sorting: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="6" fill="none" stroke="#c9a7f0" strokeWidth="4.4" />
      <rect x="5.4" y="3.2" width="5.6" height="5.6" rx="1.7" fill={BERRY} />
      <rect x="14" y="3.2" width="5.6" height="5.6" rx="1.7" fill={PEACH} />
      <rect x="9.2" y="15.2" width="5.6" height="5.6" rx="1.7" fill={MINT} />
    </>
  ),
  colouring: (
    <>
      <path
        d="M12 2.5 C6 2.5 2 6.8 2 12 C2 17.4 6.2 21.5 11.4 21.5 C13.4 21.5 14 20.2 13.4 18.8 C12.7 17.1 13.7 15.4 15.6 15.4 H18 C20.6 15.4 22 13.8 22 11.4 C22 6.3 17.6 2.5 12 2.5 z"
        fill="#e9b98a"
      />
      <circle cx="7" cy="11.6" r="1.9" fill={BERRY} />
      <circle cx="9.8" cy="7" r="1.9" fill={PEACH} />
      <circle cx="14.8" cy="6.8" r="1.9" fill={MINT} />
      <circle cx="18" cy="11" r="1.9" fill={SKY} />
    </>
  ),
  guided: (
    <>
      <path d="M4 20.5 L5.2 15.2 L15.4 5 L19.4 9 L9.2 19.2 z" fill={PEACH} />
      <path d="M15.4 5 L17 3.4 a2.4 2.4 0 0 1 3.4 0 l.6 .6 a2.4 2.4 0 0 1 0 3.4 L19.4 9 z" fill={BERRY} />
      <path d="M4 20.5 L5.2 15.2 L9.2 19.2 z" fill="#ffe3bd" />
      <path d="M4 20.5 L4.6 17.9 L6.6 19.9 z" fill={LILAC} />
    </>
  ),
  mystery: (
    <>
      <circle cx="12" cy="12" r="10" fill={LILAC} />
      <path
        d="M8.8 9.4 a3.3 3.3 0 1 1 4.8 2.9 c-1.1 .6 -1.6 1.2 -1.6 2.4"
        fill="none"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="12" cy="18" r="1.5" fill="#ffe08a" />
    </>
  ),
} satisfies Record<string, ReactNode>

export type ChoiceIconName = keyof typeof DRAWINGS

export const ChoiceIcon = ({ name }: { name: ChoiceIconName }) => (
  <svg className="choice-icon" viewBox="0 0 24 24" aria-hidden="true">
    {DRAWINGS[name]}
  </svg>
)
