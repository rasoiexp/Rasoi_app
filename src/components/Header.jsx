export default function Header({ brand }) {
  return (
    <header>
      <div className="mark">{brand.logoMark}</div>
      <div>
        <h1>{brand.name}</h1>
        <small>{brand.tagline}</small>
      </div>
    </header>
  );
}
