import React, { forwardRef } from 'react';
import './Input.css';

export const Input = forwardRef(({ 
  label, 
  error, 
  icon, 
  helperText, 
  className = '', 
  fullWidth = true,
  ...props 
}, ref) => {
  const widthClass = fullWidth ? 'input-full' : '';
  const errorClass = error ? 'input-error' : '';
  const withIconClass = icon ? 'input-with-icon' : '';

  return (
    <div className={`input-group ${widthClass} ${className}`}>
      {label && <label className="input-label">{label}</label>}
      <div className="input-wrapper">
        {icon && <span className="input-icon">{icon}</span>}
        <input 
          ref={ref}
          className={`input-field ${errorClass} ${withIconClass}`} 
          {...props} 
        />
      </div>
      {error && <span className="input-message error-message">{error}</span>}
      {helperText && !error && <span className="input-message">{helperText}</span>}
    </div>
  );
});

Input.displayName = 'Input';
