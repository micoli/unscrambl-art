export type Mood = 'calm' | 'worried' | 'delighted'

const MOUTHS: Record<Mood, string> = {
  calm: 'M44 74 q6 6 6 0 q0 6 6 0',
  worried: 'M44 79 q6 -7 12 0',
  delighted: 'M42 73 q8 14 16 0 z',
}

export const Bunny = ({ mood }: { mood: Mood }) => (
  <svg className={`bunny ${mood}`} viewBox="0 0 100 100" aria-hidden="true">
    <g className="ears" fill="#fff6ea" stroke="#d9a9c4" strokeWidth="2.5">
      <ellipse cx="33" cy="25" rx="10" ry="24" transform="rotate(-10 33 25)" />
      <ellipse cx="67" cy="25" rx="10" ry="24" transform="rotate(10 67 25)" />
      <g fill="#ffc4da" stroke="none">
        <ellipse cx="33" cy="27" rx="5" ry="16" transform="rotate(-10 33 27)" />
        <ellipse cx="67" cy="27" rx="5" ry="16" transform="rotate(10 67 27)" />
      </g>
    </g>
    <ellipse cx="50" cy="66" rx="34" ry="29" fill="#fff6ea" stroke="#d9a9c4" strokeWidth="2.5" />
    <ellipse cx="27" cy="73" rx="6.5" ry="4.5" fill="#ffb3cf" />
    <ellipse cx="73" cy="73" rx="6.5" ry="4.5" fill="#ffb3cf" />
    {mood === 'delighted' ? (
      <path d="M31 64 q5 -7 10 0 M59 64 q5 -7 10 0" fill="none" stroke="#6b4a7d" strokeWidth="3" strokeLinecap="round" />
    ) : (
      <g className="eyes">
        <circle cx="36" cy="63" r="4.6" fill="#6b4a7d" />
        <circle cx="64" cy="63" r="4.6" fill="#6b4a7d" />
        <circle cx="37.6" cy="61.3" r="1.6" fill="#fff" />
        <circle cx="65.6" cy="61.3" r="1.6" fill="#fff" />
      </g>
    )}
    <path d="M47 69 h6 l-3 3.5 z" fill="#ff8db5" />
    <path d={MOUTHS[mood]} fill={mood === 'delighted' ? '#ff8db5' : 'none'} stroke="#6b4a7d" strokeWidth="2" strokeLinecap="round" />
    <g fill="#ff7fb0" stroke="#e35f95" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M66 42 l-15 -9 v18 z" />
      <path d="M66 42 l15 -9 v18 z" />
      <circle cx="66" cy="42" r="4.5" fill="#ffd1e3" />
    </g>
  </svg>
)
