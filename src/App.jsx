import { useState } from 'react';
import useRasoiData from './hooks/useRasoiData.js';
import useLocalStorage from './hooks/useLocalStorage.js';
import Header from './components/Header.jsx';
import Home from './components/Home.jsx';
import Menu from './components/Menu.jsx';
import Cart from './components/Cart.jsx';
import Orders from './components/Orders.jsx';
import Profile from './components/Profile.jsx';
import BottomNav from './components/BottomNav.jsx';

export default function App() {
  const { data, error } = useRasoiData();
  const [bag, setBag] = useLocalStorage('rasoi-bag', {});
  const [page, setPage] = useState('home');

  const change = (id, delta) =>
    setBag(prev => {
      const next = { ...prev, [id]: (prev[id] || 0) + delta };
      if (next[id] <= 0) delete next[id];
      return next;
    });

  const go = p => { setPage(p); window.scrollTo(0, 0); };

  if (error) return <p className="wrap">Could not load menu data. Please refresh.</p>;
  if (!data) return null;

  const cartCount = Object.values(bag).reduce((a, b) => a + b, 0);

  return (
    <>
      <Header brand={data.brand} />
      <main className="wrap">
        <Home data={data} hidden={page !== 'home'} bag={bag} onChange={change} onGo={go} />
        <Menu dishes={data.dishes} hidden={page !== 'menu'} bag={bag} onChange={change} />
        <Cart data={data} hidden={page !== 'cart'} bag={bag} onChange={change} />
        <Orders statuses={data.deliveryStatuses} hidden={page !== 'orders'} />
        <Profile brand={data.brand} contact={data.contact} hidden={page !== 'profile'} />
      </main>
      <BottomNav items={data.navigation} page={page} onGo={go} cartCount={cartCount} />
    </>
  );
}
