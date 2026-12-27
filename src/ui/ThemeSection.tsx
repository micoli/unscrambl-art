import { texts } from '../i18n/texts.ts'
import { isOpen, type Library } from '../library/library.ts'
import { type Format, pageOf, type Theme } from '../pictures/album.ts'
import { LevelCard } from './LevelCard.tsx'

interface Props {
  theme: Theme
  format: Format
  library: Library
  onPlay: (id: string) => void
}

export const ThemeSection = ({ theme, format, library, onPlay }: Props) => {
  const levels = pageOf(theme, format)
  const won = levels.filter(({ id }) => library.results[id]).length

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
          <LevelCard key={level.id} level={level} library={library} open={isOpen(library, level)} onPlay={() => onPlay(level.id)} />
        ))}
      </div>
    </section>
  )
}
