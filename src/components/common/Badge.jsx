import React from 'react';
import './Badge.css';

export function Badge({ 
  children, 
  variant = 'primary', 
  className = '', 
  ...props 
}) {
  const baseClass = 'badge';
  const variantClass = `badge-${variant}`;
  
  return (
    <span className={`${baseClass} ${variantClass} ${className}`} {...props}>
      {children}
    </span>
  );
}
