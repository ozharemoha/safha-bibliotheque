import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './components/dashboard/Dashboard';
import BookCatalog from './components/livres/BookCatalog';
import EmpruntsManager from './components/emprunts/EmpruntsManager';
import AchatsManager from './components/achats/AchatsManager';
import CategoryList from './components/categories/CategoryList';
import TagList from './components/tags/TagList';
import AuteurList from './components/auteurs/AuteurList';
import ContactView from './components/common/ContactView';
import AboutView from './components/common/AboutView';
import NotFound404 from './components/common/NotFound404';
import AuthPage from './components/auth/AuthPage';
import ProfilePage from './components/auth/ProfilePage';
import { ToastProvider } from './components/ui/Toast';
import { LanguageProvider } from './i18n/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import './App.css';

function RequireAuth({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return null;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}

function PublicOnly({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              {/* Pages d'authentification plein écran */}
              <Route
                path="/login"
                element={
                  <PublicOnly>
                    <AuthPage initialMode="login" />
                  </PublicOnly>
                }
              />
              <Route
                path="/signup"
                element={
                  <PublicOnly>
                    <AuthPage initialMode="signup" />
                  </PublicOnly>
                }
              />

              {/* Application principale (protégée : connexion obligatoire) */}
              <Route
                element={
                  <RequireAuth>
                    <Layout />
                  </RequireAuth>
                }
              >
                <Route path="/" element={<Dashboard />} />
                <Route path="/dashboard" element={<Dashboard />} />

                {/* Profil utilisateur */}
                <Route path="/profile" element={<ProfilePage />} />

                {/* Partie 2 : Catalogue des Livres */}
                <Route path="/livres" element={<BookCatalog />} />

                {/* Partie 3 : Flux Métiers (Emprunts & Achats) */}
                <Route path="/emprunts" element={<EmpruntsManager />} />
                <Route path="/achats" element={<AchatsManager />} />

                {/* Partie 1 : Référentiels */}
                <Route path="/categories" element={<CategoryList />} />
                <Route path="/tags" element={<TagList />} />
                <Route path="/auteurs" element={<AuteurList />} />

                {/* Pages secondaires */}
                <Route path="/contact" element={<ContactView />} />
                <Route path="/apropos" element={<AboutView />} />
                <Route path="/a-propos" element={<Navigate to="/apropos" replace />} />

                {/* Route 404 */}
                <Route path="*" element={<NotFound404 />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
