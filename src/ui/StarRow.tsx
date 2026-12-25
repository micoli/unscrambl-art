import { texts } from '../i18n/texts.ts'

const STAR = 'M12 2.6 l2.8 6 6.5 .8 -4.8 4.5 1.3 6.5 -5.8 -3.2 -5.8 3.2 1.3 -6.5 -4.8 -4.5 6.5 -.8 z'

export const StarRow = ({ stars }: { stars: number }) => (
  <span className="stars" role="img" aria-label={texts.stars(stars)}>
    {[1, 2, 3].map((rank) => (
      <svg key={rank} viewBox="0 0 24 24" className={rank <= stars ? 'won' : undefined} aria-hidden="true">
        <path d={STAR} />
      </svg>
    ))}
  </span>
)
