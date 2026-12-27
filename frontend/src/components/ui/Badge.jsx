import React from 'react';

const tones = {
  default: 'bg-surface text-text-secondary border border-border',
  accent: 'bg-accent/15 text-accent border border-accent/30',
  success: 'bg-success/15 text-success border border-success/30',
  error: 'bg-error/15 text-error border border-error/30',
  warning: 'bg-warning/15 text-warning border border-warning/30',
  info: 'bg-info/15 text-info border border-info/30',
};

export const Badge = ({ tone = 'default', className = '', children, ...props }) => (
  <span
    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full ${tones[tone] || tones.default} ${className}`}
    {...props}
  >
    {children}
  </span>
);

export default Badge;
