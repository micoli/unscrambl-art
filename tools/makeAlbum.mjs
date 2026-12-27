import { writeFileSync } from 'node:fs'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { encodeGift } from '../src/library/shareCode.ts'
import { CUT } from '../src/pictures/cut.ts'
import { makeLevel } from '../src/rules/makeLevel.ts'
import { seededRandom } from '../src/rules/random.ts'
import { cutPanel, panelsOf, readSheet } from './cutSheet.mjs'
import { enlarge } from './enlarge.mjs'
import { SHEETS } from './sheets.mjs'
import { fillEnclosed, touchUp } from './touchUp.mjs'

const SOURCE = new URL('../pictures/sheets/', import.meta.url)
const RESULT = new URL('../src/pictures/cut.ts', import.meta.url)
const LARGE_RESULT = new URL('../src/pictures/cutLarge.ts', import.meta.url)
const AT_ONCE = 5
const SEEDS = [1, 2, 3]
const [SMALLEST_BELT, LARGEST_BELT] = [60, 110]
const BELT_SHARE = 1 / 10
const LARGE_SIDE = 48
const LARGE_BELT = 60

const beltFor = ({ backings }) => Math.min(LARGEST_BELT, Math.max(SMALLEST_BELT, Math.round((backings.length * BELT_SHARE) / 10) * 10))

/** Pictures already in the album keep their place, since it decides which one a win opens. New ones follow, easiest first. */
const inOrder = (theme, pictures) => {
  const known = Object.keys(CUT[theme] ?? {})
  const place = ({ name }) => (known.includes(name) ? known.indexOf(name) : known.length)
  return pictures.sort((a, b) => place(a) - place(b) || a.effort - b.effort)
}

const longest = ({ width, height }) => Math.max(width, height)

const cut = (sheet, frame, options) => touchUp(cutPanel(sheet, frame, options), options.touchUps, options.repaint)

/** Takes the detail of the sheet when it has enough, and smooths the picture otherwise. */
const largeCode = (sheet, frame, { largePitch, ...others }) => {
  const options = { ...others, pitch: largePitch ?? others.pitch }
  const full = options.side ? cutPanel(sheet, frame, { ...options, side: undefined }) : cut(sheet, frame, options)
  const picture =
    longest(full) < LARGE_SIDE ? enlarge(full, LARGE_SIDE) : cutPanel(sheet, frame, { outline: 0.4, ...options, side: LARGE_SIDE })
  const touched = touchUp(picture, options.largeTouchUps)
  const filled = options.largeWalls === undefined ? touched : fillEnclosed(touched, options.largeWalls)
  return encodeGift({ picture: filled, wishes: { capacity: LARGE_BELT } })
}

const cutSheet = ({ file, theme, pitch, panels }) => {
  const sheet = readSheet(new URL(`${encodeURIComponent(file)}.jpeg`, SOURCE).pathname.replaceAll('%20', ' '))
  const frames = panelsOf(sheet)
  if (frames.length !== panels.length) throw new Error(`${file}: ${frames.length} panels instead of ${panels.length}`)
  const pictures = panels.map((panel, index) => {
    const options = typeof panel === 'string' ? { name: panel } : panel
    const cutting = { pitch, ...options }
    const picture = cut(sheet, frames[index], cutting)
    const wishes = { capacity: beltFor(picture) }
    const touches = SEEDS.map((seed) => makeLevel(picture, wishes, seededRandom(seed)).proof.length)
    const effort = touches.reduce((sum, count) => sum + count, 0) / SEEDS.length
    return {
      name: options.name,
      effort,
      size: `${picture.width}x${picture.height}`,
      code: encodeGift({ picture, wishes }),
      largeCode: largeCode(sheet, frames[index], cutting),
    }
  })
  return { theme, pictures: inOrder(theme, pictures) }
}

const cutApart = (index) =>
  new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: index })
    worker.on('message', resolve)
    worker.on('error', reject)
  })

const write = (file, name, order, album, code) => {
  const themes = album.map(
    ({ theme, pictures }) => `  ${theme}: {\n${pictures.map((picture) => `    ${picture.name}: '${picture[code]}',\n`).join('')}  },\n`,
  )
  writeFileSync(
    file,
    `/** Made by \`npm run album\` from the sheets, ${order}. Each one is a share code. */\nexport const ${name} = {\n${themes.join('')}} as const\n`,
  )
}

const main = async () => {
  const album = []
  const waiting = SHEETS.keys()
  const work = async () => {
    for (const index of waiting) album[index] = await cutApart(index)
  }
  await Promise.all(Array.from({ length: AT_ONCE }, work))
  write(RESULT, 'CUT', 'easiest pictures first', album, 'code')
  write(LARGE_RESULT, 'CUT_LARGE', 'under the names of `cut.ts`', album, 'largeCode')
  for (const { theme, pictures } of album) {
    console.log(theme, pictures.map(({ name, size, effort }) => `${name} ${size} ${Math.round(effort)}`).join(', '))
  }
}

if (isMainThread) await main()
else parentPort.postMessage(cutSheet(SHEETS[workerData]))
