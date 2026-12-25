const PATHS = {
  undo: 'M9 5 L4 10 L9 15 M4 10 H14 a5 5 0 0 1 0 10 H10',
  hint: 'M12 3 l2.4 5.6 6 .5 -4.6 4 1.4 6 -5.2 -3.2 -5.2 3.2 1.4 -6 -4.6 -4 6 -.5 z',
  extend: 'M12 5 V19 M5 12 H19',
  photo: 'M4 8 h4 l1.5 -3 h5 l1.5 3 h4 v11 h-16 z M12 16.2 a3 3 0 1 0 0 -6 a3 3 0 0 0 0 6',
  close: 'M6 6 L18 18 M18 6 L6 18',
  restart: 'M19 12 a7 7 0 1 1 -2.2 -5.1 M19 3 V8 H14',
}

export type IconName = keyof typeof PATHS

export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATHS[name]} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
