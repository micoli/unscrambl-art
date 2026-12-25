const COLOURS = ['#ff9ec4', '#c9a7f0', '#a8e6cf', '#ffe08a', '#9bd3f5']
const PIECES = Array.from({ length: 36 }, (_, index) => ({
  left: `${(index * 37) % 100}%`,
  background: COLOURS[index % COLOURS.length],
  animationDelay: `${(index % 9) * 0.13}s`,
  animationDuration: `${2.4 + (index % 5) * 0.35}s`,
}))

export const Confetti = () => (
  <div className="confetti" aria-hidden="true">
    {PIECES.map((style, index) => (
      <i key={index} style={style} />
    ))}
  </div>
)
