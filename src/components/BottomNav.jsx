export default function BottomNav({ items, page, onGo, cartCount }) {
  return (
    <nav>
      {items.map(it => (
        <button key={it.page} className={page === it.page ? 'active' : ''} onClick={() => onGo(it.page)}>
          <b>{it.icon}</b>{it.label}{it.page === 'cart' && <> <span id="navqty">{cartCount ? `(${cartCount})` : ''}</span></>}
        </button>
      ))}
    </nav>
  );
}
