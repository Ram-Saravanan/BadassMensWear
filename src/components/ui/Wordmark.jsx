// The brand lockup. Set its size with a text-[..px] class (the size of "Badass"); colour is inherited.
export default function Wordmark({ className = '' }) {
  return (
    <span className={`inline-flex flex-col text-left normal-case ${className}`}>
      <span className="font-accent font-normal italic leading-[0.75] tracking-normal">Badass</span>
      {/* 8px floor keeps the small line readable in the navbar. */}
      <span className="mt-[0.4em] font-poppins text-[max(0.22em,8px)] font-bold uppercase leading-none tracking-[0.42em]">Menswear</span>
    </span>
  )
}
