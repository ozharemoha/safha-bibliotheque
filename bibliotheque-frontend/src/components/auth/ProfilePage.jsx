import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Shield,
  Save,
  LogOut,
  Loader2,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { useToast } from '../ui/Toast';

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const { lang } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [nom, setNom] = useState(user?.nom || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [saving, setSaving] = useState(false);

  const isAr = lang === 'ar';

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ nom, bio, avatarUrl });
      showToast(
        isAr ? 'تم تحديث الملف الشخصي بنجاح!' : 'Profil mis à jour avec succès !',
        'success'
      );
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.nom || user?.email || 'U')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            <User size={26} className="section-title-icon" />
            {isAr ? 'الملف الشخصي' : 'Mon Profil'}
          </h2>
          <p className="section-subtitle">
            {isAr
              ? 'إدارة بيانات حسابك والوصول المباشر إلى لوحة القيادة.'
              : 'Gérez les informations de votre compte et accédez à votre tableau de bord.'}
          </p>
        </div>

        <div className="section-header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/dashboard')}
          >
            <LayoutDashboard size={15} />
            <span>{isAr ? 'لوحة القيادة' : 'Tableau de Bord'}</span>
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={handleLogout}
          >
            <LogOut size={15} />
            <span>{isAr ? 'تسجيل الخروج' : 'Se déconnecter'}</span>
          </button>
        </div>
      </div>

      <div className="profile-grid">
        <div className="card profile-summary-card">
          <div className="profile-avatar-lg">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.nom} />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <h3 className="profile-name">{user?.nom}</h3>
          <p className="profile-email">
            <Mail size={14} /> {user?.email}
          </p>
          <span className="count-badge">
            <Shield size={13} /> {user?.role || 'MEMBRE'}
          </span>
        </div>

        <div className="card form-card">
          <div className="form-header">
            <h3 className="form-title">
              {isAr ? 'تعديل المعلومات' : 'Modifier mes informations'}
            </h3>
          </div>

          <form onSubmit={handleSave} className="app-form">
            <div className="form-group">
              <label htmlFor="profile-nom" className="form-label">
                {isAr ? 'الاسم الكامل' : 'Nom complet'}
              </label>
              <input
                id="profile-nom"
                type="text"
                className="form-input"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="profile-avatar" className="form-label">
                {isAr ? 'رابط الصورة الشخصية' : "URL de l'avatar"}
              </label>
              <input
                id="profile-avatar"
                type="url"
                className="form-input"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>

            <div className="form-group">
              <label htmlFor="profile-bio" className="form-label">
                {isAr ? 'نبذة مختصرة' : 'Bio'}
              </label>
              <textarea
                id="profile-bio"
                rows="3"
                className="form-textarea"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="spinning" />
                    <span>{isAr ? 'جاري الحفظ...' : 'Enregistrement...'}</span>
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    <span>{isAr ? 'حفظ التغييرات' : 'Enregistrer'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
