const HEART = 'M12 21 L3 12 a5.2 5.2 0 0 1 9 -6 a5.2 5.2 0 0 1 9 6 z'
const GLINT = 'M12 1 Q13.5 10.5 23 12 Q13.5 13.5 12 23 Q10.5 13.5 1 12 Q10.5 10.5 12 1 z'

const SPARKLES = [
  { shape: HEART, left: 7, top: 22, size: 26 },
  { shape: GLINT, left: 18, top: 58, size: 20 },
  { shape: HEART, left: 27, top: 12, size: 15 },
  { shape: GLINT, left: 71, top: 14, size: 24 },
  { shape: HEART, left: 80, top: 52, size: 21 },
  { shape: GLINT, left: 90, top: 70, size: 15 },
]

export const Sparkles = () => (
  <div className="sparkles" aria-hidden="true">
    {SPARKLES.map(({ shape, left, top, size }, index) => (
      <svg
        key={left}
        viewBox="0 0 24 24"
        aria-hidden="true"
        style={{ left: `${left}%`, top: `${top}%`, width: size, animationDelay: `${index * -0.7}s` }}
      >
        <path d={shape} />
      </svg>
    ))}
  </div>
)
