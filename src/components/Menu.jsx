import DishCard from './DishCard.jsx';

export default function Menu({ dishes, hidden, bag, onChange }) {
  return (
    <section id="menu" className={hidden ? 'hidden' : ''}>
      <div className="title">
        <h2>Menu selection</h2>
        <span className="muted">Tap Add to choose quantity</span>
      </div>
      <div className="grid" id="list">
        {dishes.map(d => <DishCard key={d.id} dish={d} qty={bag[d.id] || 0} onChange={onChange} />)}
      </div>
    </section>
  );
}
