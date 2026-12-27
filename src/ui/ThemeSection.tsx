import { texts } from '../i18n/texts.ts'
import { isOpen, type Library } from '../library/library.ts'
import type { Way } from '../library/mode.ts'
import { isWonIn } from '../library/progress.ts'
import { type Format, pageOf, type Theme } from '../pictures/album.ts'
import { LevelCard } from './LevelCard.tsx'

interface Props {
  theme: Theme
  format: Format
  library: Library
  way: Way
  onPlay: (id: string) => void
}

export const ThemeSection = ({ theme, format, library, way, onPlay }: Props) => {
  const levels = pageOf(theme, format)
  const won = levels.filter(({ id }) => isWonIn(library, way, id)).length

  return (
    <section className={`page ${theme}`}>
      <div className="heading">
        <h2>{texts.themes[theme]}</h2>
        <span className="count" role="img" aria-label={texts.wonCount(won, levels.length)}>
          ♥ {won}/{levels.length}
        </span>
      </div>
      <div className="cards">
        {levels.map((level) => (
          <LevelCard
            key={level.id}
            level={level}
            library={library}
            way={way}
            open={isOpen(library, level)}
            onPlay={() => onPlay(level.id)}
          />
        ))}
      </div>
    </section>
  )
}
