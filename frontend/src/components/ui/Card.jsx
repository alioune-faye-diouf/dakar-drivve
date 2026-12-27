import React from 'react';

const variants = {
  default: 'bg-surface border border-border',
  elevated: 'bg-surface-elevated border border-border shadow-md',
  outline: 'bg-transparent border border-border-strong',
  ivory: 'bg-ivory text-bg border border-transparent',
};

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export const Card = React.forwardRef(function Card(
  { variant = 'default', padding = 'md', className = '', children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={`${variants[variant] || variants.default} ${paddings[padding] || paddings.md} rounded-lg ${className}`}
      {...props}
    >
      {children}
    </div>
  );
});

export const CardHeader = ({ className = '', children, ...props }) => (
  <div className={`mb-4 ${className}`} {...props}>{children}</div>
);
export const CardTitle = ({ className = '', children, ...props }) => (
  <h3 className={`font-display text-xl text-text ${className}`} {...props}>{children}</h3>
);
export const CardDescription = ({ className = '', children, ...props }) => (
  <p className={`text-sm text-text-secondary ${className}`} {...props}>{children}</p>
);
export const CardContent = ({ className = '', children, ...props }) => (
  <div className={className} {...props}>{children}</div>
);

export default Card;
