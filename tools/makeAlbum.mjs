import { writeFileSync } from 'node:fs'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { encodeGift } from '../src/library/shareCode.ts'
import { makeLevel } from '../src/rules/makeLevel.ts'
import { seededRandom } from '../src/rules/random.ts'
import { cutPanel, panelsOf, readSheet } from './cutSheet.mjs'
import { SHEETS } from './sheets.mjs'

const SOURCE = new URL('../pictures/sheets/', import.meta.url)
const RESULT = new URL('../src/pictures/cut.ts', import.meta.url)
const AT_ONCE = 5
const SEEDS = [1, 2, 3]
const [SMALLEST_BELT, LARGEST_BELT] = [60, 110]
const BELT_SHARE = 1 / 10

const beltFor = ({ backings }) => Math.min(LARGEST_BELT, Math.max(SMALLEST_BELT, Math.round((backings.length * BELT_SHARE) / 10) * 10))

const cutSheet = ({ file, theme, pitch, panels }) => {
  const sheet = readSheet(new URL(`${encodeURIComponent(file)}.jpeg`, SOURCE).pathname.replaceAll('%20', ' '))
  const frames = panelsOf(sheet)
  if (frames.length !== panels.length) throw new Error(`${file}: ${frames.length} panels instead of ${panels.length}`)
  const pictures = panels.map((panel, index) => {
    const options = typeof panel === 'string' ? { name: panel } : panel
    const picture = cutPanel(sheet, frames[index], { pitch, ...options })
    const wishes = { capacity: beltFor(picture), forgiving: true }
    const touches = SEEDS.map((seed) => makeLevel(picture, wishes, seededRandom(seed)).proof.length)
    const effort = touches.reduce((sum, count) => sum + count, 0) / SEEDS.length
    return { name: options.name, effort, size: `${picture.width}x${picture.height}`, code: encodeGift({ picture, wishes }) }
  })
  return { theme, pictures: pictures.sort((a, b) => a.effort - b.effort) }
}

const cutApart = (index) =>
  new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: index })
    worker.on('message', resolve)
    worker.on('error', reject)
  })

const main = async () => {
  const album = []
  const waiting = SHEETS.keys()
  const work = async () => {
    for (const index of waiting) album[index] = await cutApart(index)
  }
  await Promise.all(Array.from({ length: AT_ONCE }, work))
  const themes = album.map(
    ({ theme, pictures }) => `  ${theme}: {\n${pictures.map(({ name, code }) => `    ${name}: '${code}',\n`).join('')}  },\n`,
  )
  writeFileSync(
    RESULT,
    `/** Made by \`npm run album\` from the sheets, easiest pictures first. Each one is a share code. */\nexport const CUT = {\n${themes.join('')}} as const\n`,
  )
  for (const { theme, pictures } of album) {
    console.log(theme, pictures.map(({ name, size, effort }) => `${name} ${size} ${Math.round(effort)}`).join(', '))
  }
}

if (isMainThread) await main()
else parentPort.postMessage(cutSheet(SHEETS[workerData]))
