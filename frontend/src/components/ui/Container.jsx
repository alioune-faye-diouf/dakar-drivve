import React from 'react';

const widths = {
  sm: 'max-w-3xl',
  md: 'max-w-5xl',
  lg: 'max-w-7xl',
  full: 'max-w-none',
};

export const Container = ({ size = 'lg', className = '', children, ...props }) => (
  <div className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${widths[size] || widths.lg} ${className}`} {...props}>
    {children}
  </div>
);

export default Container;
