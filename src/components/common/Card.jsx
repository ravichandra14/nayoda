import React from 'react';
import './Card.css';

export function Card({ children, className = '', hoverable = false, ...props }) {
  const baseClass = 'card';
  const hoverClass = hoverable ? 'card-hoverable' : '';
  
  return (
    <div className={`${baseClass} ${hoverClass} ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', ...props }) {
  return <div className={`card-header ${className}`} {...props}>{children}</div>;
}

export function CardContent({ children, className = '', ...props }) {
  return <div className={`card-content ${className}`} {...props}>{children}</div>;
}

export function CardFooter({ children, className = '', ...props }) {
  return <div className={`card-footer ${className}`} {...props}>{children}</div>;
}
