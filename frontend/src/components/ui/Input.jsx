import React from 'react';

export const Input = React.forwardRef(function Input(
  { label, error, id, className = '', ...props },
  ref,
) {
  const inputId = id || props.name;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-text-secondary mb-2">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={`w-full rounded-lg border bg-bg px-4 py-3 text-text placeholder:text-text-muted
          focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent
          disabled:opacity-50 disabled:pointer-events-none
          ${error ? 'border-error' : 'border-white/[0.09]'} ${className}`}
        aria-invalid={!!error}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-error">{error}</p>}
    </div>
  );
});

export const Textarea = React.forwardRef(function Textarea(
  { label, error, id, className = '', ...props },
  ref,
) {
  const inputId = id || props.name;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-text-secondary mb-2">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        className={`w-full rounded-lg border bg-bg px-4 py-3 text-text placeholder:text-text-muted
          focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent
          disabled:opacity-50
          ${error ? 'border-error' : 'border-white/[0.09]'} ${className}`}
        aria-invalid={!!error}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-error">{error}</p>}
    </div>
  );
});

export default Input;
