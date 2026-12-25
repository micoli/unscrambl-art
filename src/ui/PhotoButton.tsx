interface Props {
  label: string
  camera?: boolean
  quiet?: boolean
  onPick: (files: File[]) => void
}

export const PhotoButton = ({ label, camera, quiet, onPick }: Props) => (
  <label className={quiet ? 'pick quiet' : 'pick'}>
    {label}
    <input
      type="file"
      accept="image/*"
      multiple={!camera}
      capture={camera ? 'environment' : undefined}
      onChange={(event) => {
        const files = [...(event.target.files ?? [])]
        // Emptied so that picking the same photo again still counts as a change.
        event.target.value = ''
        if (files.length > 0) onPick(files)
      }}
    />
  </label>
)
