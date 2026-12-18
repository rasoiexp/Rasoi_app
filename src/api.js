const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

// Saves the order on the server (prices are recalculated there).
// Returns the saved order, or null when the API is not configured / unreachable
// so the WhatsApp flow still works exactly as before.
export async function createOrder(payload) {
  if (!API_URL) return null;
  try {
    const r = await fetch(`${API_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      return { error: typeof err.detail === 'string' ? err.detail : 'Could not place order. Please check your details.' };
    }
    return await r.json();
  } catch {
    return null;
  }
}

// The last order placed on this device, so the Orders tab can show its live status.
export const saveLastOrder = (code, phone) => {
  try { localStorage.setItem('rasoi-last-order', JSON.stringify({ code, phone })); } catch {}
};
export const getLastOrder = () => {
  try { return JSON.parse(localStorage.getItem('rasoi-last-order') || 'null'); } catch { return null; }
};

// Status / delivery person / ETA for an order (needs the code + the phone used to order). null when unavailable.
export async function trackOrder(code, phone) {
  if (!API_URL) return null;
  try {
    const r = await fetch(`${API_URL}/api/orders/${encodeURIComponent(code)}?phone=${encodeURIComponent(phone)}`);
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}
