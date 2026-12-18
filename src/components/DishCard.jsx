export default function DishCard({ dish, qty, onChange }) {
  return (
    <article className="card">
      <div className="foodpic">
        <img loading="lazy" src={dish.image} alt={dish.name} />
      </div>
      <div className="cardbody">
        <h3>{dish.name}</h3>
        <div className="desc">{dish.description || 'Kitchen special'}</div>
        <div className="foot">
          <span className="price">₹{dish.price}</span>
          {qty ? (
            <div className="qty">
              <button onClick={() => onChange(dish.id, -1)}>−</button>
              <b>{qty}</b>
              <button onClick={() => onChange(dish.id, 1)}>+</button>
            </div>
          ) : (
            <button className="add" onClick={() => onChange(dish.id, 1)}>＋ Add</button>
          )}
        </div>
      </div>
    </article>
  );
}
