import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';

export default function Layout() {
  const location = useLocation();

  // Afficher la sidebar pour les sections de gestion et d'administration
  const isSpecialFullWidth =
    location.pathname === '/contact' || location.pathname === '/apropos';

  return (
    <div className="app-container">
      {/* Barre supérieure avec logo, navbar et statut */}
      <Header />

      {/* Corps de l'application */}
      <div className="app-body">
        {!isSpecialFullWidth ? (
          <>
            {/* Sidebar pour la gestion (Catégories, Tags, Auteurs, Livres, Emprunts) */}
            <Sidebar />
            <main className="app-content-area">
              <div className="content-wrapper">
                <Outlet />
              </div>
            </main>
          </>
        ) : (
          <main className="app-content-area fullwidth-content-area">
            <div className="content-wrapper">
              <Outlet />
            </div>
          </main>
        )}
      </div>

      <Footer />
    </div>
  );
}
