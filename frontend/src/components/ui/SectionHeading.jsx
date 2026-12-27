import React from 'react';

export const SectionHeading = ({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}) => {
  const alignClass = align === 'center' ? 'text-center mx-auto' : 'text-left';
  return (
    <div className={`max-w-3xl ${alignClass} ${className}`}>
      {eyebrow && (
        <p className="text-xs uppercase tracking-widest text-accent mb-3">{eyebrow}</p>
      )}
      {title && (
        <h2 className="font-display text-3xl md:text-4xl lg:text-5xl text-text leading-tight">
          {title}
        </h2>
      )}
      {description && (
        <p className="mt-4 text-base md:text-lg text-text-secondary leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
};

export default SectionHeading;
