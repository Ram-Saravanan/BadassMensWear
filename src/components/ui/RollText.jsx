// Each letter is stacked twice; hovering a `group` parent rolls them up one after another.
export default function RollText({ text }) {
  return (
    <span className="relative inline-flex h-[1.4em] overflow-hidden whitespace-pre leading-[1.4]">
      <span className="sr-only">{text}</span>
      {[...text].map((letter, i) => (
        <span key={i} aria-hidden="true" className="inline-block">
          {[0, 1].map(copy => (
            <span key={copy} style={{ transitionDelay: `${i * 14}ms` }} className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transform-none">
              {letter}
            </span>
          ))}
        </span>
      ))}
    </span>
  )
}
