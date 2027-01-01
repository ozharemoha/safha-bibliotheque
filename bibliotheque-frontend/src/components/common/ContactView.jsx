import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Phone, MapPin, Send, MessageSquare, Clock } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export default function ContactView() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(t('contact.sentAlert'));
    navigate('/');
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            <Mail size={24} className="section-title-icon" />
            {t('contact.title')}
          </h2>
          <p className="section-subtitle">{t('contact.subtitle')}</p>
        </div>
      </div>

      <div className="contact-grid">
        <div className="card contact-info-card">
          <h3 className="card-title mb-3">{t('contact.coordsTitle')}</h3>

          <div className="contact-item">
            <div className="contact-icon-bubble">
              <MapPin size={18} />
            </div>
            <div>
              <strong>{t('contact.addressLabel')}</strong>
              <p className="text-muted text-sm">{t('contact.addressVal')}</p>
            </div>
          </div>

          <div className="contact-item">
            <div className="contact-icon-bubble">
              <Mail size={18} />
            </div>
            <div>
              <strong>{t('contact.emailLabel')}</strong>
              <p className="text-muted text-sm">contact@safha.univ.edu</p>
            </div>
          </div>

          <div className="contact-item">
            <div className="contact-icon-bubble">
              <Phone size={18} />
            </div>
            <div>
              <strong>{t('contact.phoneLabel')}</strong>
              <p className="text-muted text-sm">+212 5 22 00 00 00 / 0800-BIBLIO</p>
            </div>
          </div>

          <div className="contact-item">
            <div className="contact-icon-bubble">
              <Clock size={18} />
            </div>
            <div>
              <strong>{t('contact.hoursLabel')}</strong>
              <p className="text-muted text-sm">{t('contact.hoursVal')}</p>
            </div>
          </div>
        </div>

        <div className="card contact-form-card">
          <h3 className="card-title mb-3">
            <MessageSquare size={18} className="text-primary inline-mr" />{' '}
            {t('contact.sendMsgTitle')}
          </h3>
          <form onSubmit={handleSubmit} className="app-form">
            <div className="form-group">
              <label className="form-label">{t('contact.fullName')}</label>
              <input type="text" className="form-input" required />
            </div>
            <div className="form-group">
              <label className="form-label">{t('contact.email')}</label>
              <input type="email" className="form-input" required />
            </div>
            <div className="form-group">
              <label className="form-label">{t('contact.message')}</label>
              <textarea rows="4" className="form-textarea" required></textarea>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                <Send size={16} />
                <span>{t('contact.sendBtn')}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
