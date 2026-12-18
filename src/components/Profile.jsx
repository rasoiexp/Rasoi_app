export default function Profile({ brand, contact, hidden }) {
  return (
    <section id="profile" className={hidden ? 'hidden' : ''}>
      <h2>Profile &amp; Settings</h2>
      <div className="panel">
        <div className="row"><span>Brand</span><b>{brand.name}</b></div>
        <div className="row"><span>Contact</span><b>{contact.primary}</b></div>
        <div className="row"><span>Alternate</span><b>{contact.alternate}</b></div>
        <div className="row"><span>Theme</span><span>{brand.themeLabel}</span></div>
        <p className="muted">Customer login, loyalty points and secure online payment need a backend and are not active in this prototype.</p>
      </div>
    </section>
  );
}
