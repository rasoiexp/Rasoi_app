import { useState, useEffect } from 'react';

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const STATIC_URL = `${import.meta.env.BASE_URL}data/rasoi-data.json`;

const getJson = url =>
  fetch(url).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });

// Dish photos from the API come as /media/... paths on the API server
const withApiImages = d => ({
  ...d,
  dishes: d.dishes.map(x => (x.image && x.image.startsWith('/') ? { ...x, image: API_URL + x.image } : x)),
});

// Loads menu + static content from the backend (/api/menu).
// If the API is not configured or unreachable, falls back to public/data/rasoi-data.json.
export default function useRasoiData() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    const fromApi = () => getJson(`${API_URL}/api/menu`).then(withApiImages);
    const source = API_URL ? fromApi().catch(() => getJson(STATIC_URL)) : getJson(STATIC_URL);
    source.then(setData).catch(setError);
  }, []);
  return { data, error };
}
