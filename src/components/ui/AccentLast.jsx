// Sets the last word of a heading in the serif italic accent. Takes a string so admin-edited titles work too.
export default function AccentLast({ text }) {
  const words = text.trim().split(' ')
  const last = words.pop()
  return (
    <>
      {words.join(' ')}{words.length > 0 && ' '}
      <span className="font-accent text-[1.12em] font-normal italic">{last}</span>
    </>
  )
}
