import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderTree,
  Tag,
  Users,
  BookOpen,
  BookOpenCheck,
  ShoppingBag,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export default function Sidebar() {
  const location = useLocation();
  const { t, lang } = useLanguage();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('bibliotech_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('bibliotech_sidebar_collapsed', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const menuItems = [
    {
      id: 'dashboard',
      label: t('sidebar.dashboard'),
      icon: LayoutDashboard,
      path: '/dashboard',
      altPath: '/',
    },
    {
      id: 'livres',
      label: t('sidebar.livres'),
      icon: BookOpen,
      path: '/livres',
    },
    {
      id: 'emprunts',
      label: t('sidebar.emprunts'),
      icon: BookOpenCheck,
      path: '/emprunts',
    },
    {
      id: 'achats',
      label: t('sidebar.achats'),
      icon: ShoppingBag,
      path: '/achats',
    },
    {
      id: 'categories',
      label: t('sidebar.categories'),
      icon: FolderTree,
      path: '/categories',
    },
    {
      id: 'tags',
      label: t('sidebar.tags'),
      icon: Tag,
      path: '/tags',
    },
    {
      id: 'auteurs',
      label: t('sidebar.auteurs'),
      icon: Users,
      path: '/auteurs',
    },
  ];

  const toggleLabel =
    lang === 'ar'
      ? collapsed
        ? 'فتح القائمة الجانبية'
        : 'طي القائمة الجانبية'
      : collapsed
        ? 'Ouvrir le menu'
        : 'Réduire le menu';

  return (
    <aside className={`app-sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header-row">
        {!collapsed && (
          <div className="sidebar-section-title">
            <span>{t('sidebar.sectionTitle')}</span>
          </div>
        )}
        <button
          type="button"
          className="sidebar-toggle-btn"
          onClick={toggleCollapsed}
          title={toggleLabel}
          aria-label={toggleLabel}
          aria-expanded={!collapsed}
        >
          {collapsed ? (
            <PanelLeftOpen size={18} className="rtl-flip" />
          ) : (
            <PanelLeftClose size={18} className="rtl-flip" />
          )}
        </button>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            location.pathname === item.path ||
            (item.altPath && location.pathname === item.altPath);

          return (
            <NavLink
              key={item.id}
              to={item.path}
              className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
              title={collapsed ? item.label : undefined}
              aria-label={item.label}
            >
              <div className="nav-item-main">
                <Icon size={19} className="nav-item-icon" />
                {!collapsed && <span className="nav-item-label">{item.label}</span>}
              </div>

              {!collapsed && isActive && (
                <ChevronRight size={16} className="active-arrow rtl-flip" />
              )}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
