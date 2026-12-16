const cipher = "0AB71F34X9C2E8#5";
export const symbol = (index, step) => cipher[(index * 7 + step * 3) % cipher.length];

export function Lettering({ text }) {
  return <span aria-hidden="true" className="lettering">
    {Array.from(text, (letter, index) => (
      <span key={index} style={{"--order": index}}
        className={letter === " " ? "space" : "glyph"}
        data-a={symbol(index, 0)} data-b={symbol(index, 1)}
        data-c={symbol(index, 2)} data-d={symbol(index, 3)}>
        {letter === " " ? "\u00a0" : letter}
      </span>
    ))}
  </span>;
}

export default function AnimatedTitle({ children }) {
  return <h2 className="section-heading" aria-label={children}>
    <Lettering text={children} /><span aria-hidden="true" className="title-dot">.</span>
  </h2>;
}
