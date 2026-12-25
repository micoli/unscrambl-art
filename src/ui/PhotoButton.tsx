interface Props {
  label: string
  camera?: boolean
  quiet?: boolean
  onPick: (file: File) => void
}

export const PhotoButton = ({ label, camera, quiet, onPick }: Props) => (
  <label className={quiet ? 'pick quiet' : 'pick'}>
    {label}
    <input
      type="file"
      accept="image/*"
      capture={camera ? 'environment' : undefined}
      onChange={(event) => {
        const file = event.target.files?.[0]
        // Emptied so that picking the same photo again still counts as a change.
        event.target.value = ''
        if (file) onPick(file)
      }}
    />
  </label>
)
