const PATHS = {
  undo: 'M9 5 L4 10 L9 15 M4 10 H14 a5 5 0 0 1 0 10 H10',
  hint: 'M12 3 l2.4 5.6 6 .5 -4.6 4 1.4 6 -5.2 -3.2 -5.2 3.2 1.4 -6 -4.6 -4 6 -.5 z',
  extend: 'M12 5 V19 M5 12 H19',
  photo: 'M4 8 h4 l1.5 -3 h5 l1.5 3 h4 v11 h-16 z M12 16.2 a3 3 0 1 0 0 -6 a3 3 0 0 0 0 6',
  home: 'M4 11.5 L12 4.5 L20 11.5 M6.5 10 V19 H17.5 V10',
  lock: 'M6 11 h12 v9 h-12 z M8.5 11 V8 a3.5 3.5 0 0 1 7 0 V11',
  share: 'M12 15 V4 M8 7.5 L12 3.5 L16 7.5 M5 13 V20 H19 V13',
  remove: 'M5 7 H19 M9 7 V4.5 H15 V7 M7 7 L8 20 H16 L17 7',
  settings: 'M4 7 H11 M17 7 H20 M14 4.5 a2.5 2.5 0 1 0 .01 0 M4 17 H7 M13 17 H20 M10 14.5 a2.5 2.5 0 1 0 .01 0',
  close: 'M6 6 L18 18 M18 6 L6 18',
  restart: 'M19 12 a7 7 0 1 1 -2.2 -5.1 M19 3 V8 H14',
}

export type IconName = keyof typeof PATHS

export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATHS[name]} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
