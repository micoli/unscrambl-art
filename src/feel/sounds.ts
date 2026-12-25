const VOLUME = 0.16
/** A pentatonic scale, in semitones: any two of its notes sound well together. */
const SCALE = [0, 2, 4, 7, 9]
const LOWEST = 523.25

export const pitchOf = (step: number) => LOWEST * 2 ** ((SCALE[step % SCALE.length]! + 12 * Math.floor(step / SCALE.length)) / 12)

let context: AudioContext | null = null

// Browsers only let a page make sound from a touch of the player, so the context starts with the first note.
const ready = () => {
  context ??= new AudioContext()
  if (context.state !== 'running') context.resume().catch(() => {})
  return context
}

export const note = (frequency: number, { after = 0, lasts = 0.25, loud = 1, glide = 1 } = {}) => {
  const audio = ready()
  const start = audio.currentTime + after
  const voice = audio.createOscillator()
  const envelope = audio.createGain()
  voice.type = 'triangle'
  voice.frequency.setValueAtTime(frequency, start)
  voice.frequency.exponentialRampToValueAtTime(frequency * glide, start + lasts)
  envelope.gain.setValueAtTime(0.0001, start)
  envelope.gain.exponentialRampToValueAtTime(VOLUME * loud, start + 0.012)
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + lasts)
  voice.connect(envelope).connect(audio.destination)
  voice.start(start)
  voice.stop(start + lasts)
}
