export function Lettering({ text }) {
  return <span aria-hidden="true" className="lettering">
    {Array.from(text, (letter, index) => (
      <span key={index} style={{"--order": index}}>{letter === " " ? "\u00a0" : letter}</span>
    ))}
  </span>;
}

export default function AnimatedTitle({ children }) {
  return <h2 className="section-heading" aria-label={children}>
    <Lettering text={children} /><span aria-hidden="true" className="title-dot">.</span>
  </h2>;
}
