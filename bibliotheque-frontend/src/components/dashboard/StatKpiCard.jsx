import React from 'react';

export default function StatKpiCard({
  title,
  value,
  icon: Icon,
  subtitle,
  highlight = 'default', // 'default' | 'warning' | 'forest' | 'clay'
  onClick,
}) {
  return (
    <div
      className={`card kpi-card kpi-${highlight} ${onClick ? 'kpi-clickable' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <div className="kpi-header">
        <span className="kpi-label">{title}</span>
        {Icon && (
          <div className="kpi-icon-box">
            <Icon size={18} />
          </div>
        )}
      </div>
      <div className="kpi-value">{value ?? 0}</div>
      {subtitle && <p className="kpi-subtitle">{subtitle}</p>}
    </div>
  );
}
