import { useState } from 'react';
import { createOrder, saveLastOrder } from '../api.js';

export default function Cart({ data, hidden, bag, onChange }) {
  const { dishes, orderModes, paymentMethods, contact } = data;
  const [form, setForm] = useState({
    nm: '', ph: '', mode: orderModes[0], addr: '', deliveryContact: '', payment: paymentMethods[0],
  });
  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  const items = dishes.filter(d => bag[d.id]);
  const total = items.reduce((s, d) => s + d.price * bag[d.id], 0);
  const n = Object.values(bag).reduce((a, b) => a + b, 0);

  const submit = async e => {
    e.preventDefault();
    if (!items.length) { alert('Please add an item first'); return; }

    // open the tab right away (inside the tap) so mobile browsers don't block it after the await
    const wa = window.open('', '_blank');

    // 1) save on the server (prices re-checked there); null = API not available -> WhatsApp only
    const saved = await createOrder({
      name: form.nm, phone: form.ph, mode: form.mode, address: form.addr,
      delivery_contact: form.deliveryContact, payment_method: form.payment,
      items: items.map(d => ({ dish_id: d.id, qty: bag[d.id] })),
    });
    if (saved && saved.error) { if (wa) wa.close(); alert(saved.error); return; }
    if (saved) saveLastOrder(saved.code, form.ph);

    // 2) notify the kitchen on WhatsApp (same message as before, plus the order code)
    const text = [
      'RASOI EXPRESS ORDER' + (saved ? ` #${saved.code}` : ''),
      ...items.map(d => `${d.name} x ${bag[d.id]} = ₹${d.price * bag[d.id]}`),
      `Total ₹${saved ? saved.total : total}`,
      `Name ${form.nm}`,
      `Phone ${form.ph}`,
      form.mode,
      `Address ${form.addr}`,
      `Delivery person contact ${form.deliveryContact || 'Not assigned'}`,
      `Payment ${form.payment}`,
    ].join('\n');
    const url = `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(text)}`;
    if (wa) wa.location.href = url; else window.open(url, '_blank');
  };

  return (
    <section id="cart" className={hidden ? 'hidden' : ''}>
      <div className="title">
        <h2>My Cart</h2>
        <span id="count" className="muted">{n ? `${n} item(s)` : ''}</span>
      </div>
      <div className="panel" id="cartcontents">
        {items.length ? (
          <>
            {items.map(d => (
              <div className="row" key={d.id}>
                <span>
                  <b>{d.name}</b><br />
                  <span className="price">₹{d.price} × {bag[d.id]}</span>
                </span>
                <div className="qty">
                  <button onClick={() => onChange(d.id, -1)}>−</button>
                  <b>{bag[d.id]}</b>
                  <button onClick={() => onChange(d.id, 1)}>+</button>
                </div>
              </div>
            ))}
            <div className="row"><b>Subtotal</b><strong>₹{total}</strong></div>
          </>
        ) : 'Cart is empty. Go to Menu and add a dish.'}
      </div>
      <h3>Delivery / Pickup details</h3>
      <form id="form" onSubmit={submit}>
        <label>Name
          <input className="field" required placeholder="Customer name" value={form.nm} onChange={set('nm')} />
        </label>
        <label>Phone
          <input className="field" required type="tel" placeholder="Phone number" value={form.ph} onChange={set('ph')} />
        </label>
        <label>Option
          <select className="field" value={form.mode} onChange={set('mode')}>
            {orderModes.map(m => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label>Address / note
          <textarea className="field" rows="3" placeholder="Delivery address or pickup note" value={form.addr} onChange={set('addr')} />
        </label>
        <label>Delivery person contact number (optional)
          <input className="field" type="tel" placeholder="Delivery person phone number" value={form.deliveryContact} onChange={set('deliveryContact')} />
        </label>
        <label>Payment method
          <select className="field" value={form.payment} onChange={set('payment')}>
            {paymentMethods.map(m => <option key={m}>{m}</option>)}
          </select>
        </label>
        <button className="primary">Send order on WhatsApp →</button>
        <p className="muted">Demo checkout sends your order to the kitchen via WhatsApp; no payment is processed in-app.</p>
      </form>
    </section>
  );
}
