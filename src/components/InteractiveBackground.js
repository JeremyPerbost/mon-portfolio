import "./InteractiveBackground.css";

export default function InteractiveBackground() {
  return (
    <div className="ambient-background" aria-hidden="true">
      <div className="ambient-halo" />
      <div className="ambient-grid" />
    </div>
  );
}
