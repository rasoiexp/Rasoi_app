import { useEffect, useRef, useState } from 'react';
import { getLastOrder, trackOrder } from '../api.js';
import useLocalStorage from '../hooks/useLocalStorage.js';

export default function Orders({ statuses, hidden }) {
  const [saved, setSaved] = useLocalStorage('rasoi-rider', {});
  const [f, setF] = useState({
    name: saved.name || '',
    phone: saved.phone || '',
    status: saved.status || statuses[0],
    eta: saved.eta || '',
  });
  const [msg, setMsg] = useState(
    saved.name ? 'Saved delivery information for ' + saved.name : 'No delivery person information saved yet.'
  );
  const set = key => e => setF(x => ({ ...x, [key]: e.target.value }));

  // If an order was placed on this device, show its live status from the kitchen (refreshes every 15 s)
  const applied = useRef('');
  useEffect(() => {
    if (hidden) return;
    const last = getLastOrder();
    if (!last) return;
    let alive = true;
    const poll = async () => {
      const t = await trackOrder(last.code, last.phone);
      if (!alive || !t) return;
      const sig = JSON.stringify([t.status, t.rider_name, t.rider_phone, t.eta]);
      if (sig === applied.current) return; // only overwrite the fields when the kitchen changed something
      applied.current = sig;
      setF(x => ({
        name: t.rider_name || x.name,
        phone: t.rider_phone || x.phone,
        status: statuses.includes(t.status) ? t.status : x.status,
        eta: t.eta || x.eta,
      }));
      setMsg(`Order #${t.code}: ${t.status}` + (t.rider_name ? ` · ${t.rider_name}` : ''));
    };
    poll();
    const id = setInterval(poll, 15000);
    return () => { alive = false; clearInterval(id); };
  }, [hidden, statuses]);

  const call = () => {
    const p = f.phone.trim();
    if (!p) { alert("Delivery person's contact number has not been entered yet."); return; }
    window.location.href = 'tel:' + p;
  };
  const save = () => {
    const r = { name: f.name.trim(), phone: f.phone.trim(), status: f.status, eta: f.eta.trim() };
    setSaved(r);
    setMsg(r.name ? 'Saved delivery information for ' + r.name : 'Delivery information saved.');
  };

  return (
    <section id="orders" className={hidden ? 'hidden' : ''}>
      <h2>Order updates</h2>
      <div className="panel">
        <h3>🛵 Your delivery partner</h3>
        <p className="muted">Delivery details will be shown here when the kitchen assigns a delivery person.</p>
        <label>Delivery person name
          <input className="field" placeholder="Enter delivery person's name" value={f.name} onChange={set('name')} />
        </label>
        <label>Contact number
          <input className="field" type="tel" placeholder="Enter contact number" value={f.phone} onChange={set('phone')} />
        </label>
        <button className="primary" type="button" onClick={call}>☎ Call delivery person</button>
        <label>Delivery status
          <select className="field" value={f.status} onChange={set('status')}>
            {statuses.map(s => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Estimated arrival time
          <input className="field" placeholder="e.g. 25 minutes" value={f.eta} onChange={set('eta')} />
        </label>
        <button className="primary" type="button" onClick={save}>Save delivery information</button>
        <p className="muted">{msg}</p>
        <p className="muted">Prototype note: these details are entered manually on this device. Automatic driver assignment and live tracking require a connected backend.</p>
      </div>
    </section>
  );
}
