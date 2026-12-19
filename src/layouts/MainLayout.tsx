import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
// Structure commune à toutes les pages recruteur : menu + en-tête + contenu de la page (Outlet).
export default function MainLayout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="app">
      <Sidebar open={open} onNavigate={() => setOpen(false)} />
      <div className="main"><Header onMenu={() => setOpen(!open)} /><div className="content"><Outlet /></div></div>
    </div>
  );
}
