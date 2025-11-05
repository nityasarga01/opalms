
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white transition-all duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed';

  let variantStyles = '';
  switch (variant) {
    case 'primary': // Yellow/Orange for hero button or main CTA
      variantStyles = 'bg-yellow-500 text-black hover:bg-yellow-400 focus:ring-yellow-500 shadow-sm hover:shadow-lg';
      break;
    case 'secondary': // Sky blue for other primary actions
      variantStyles = 'bg-sky-600 text-white hover:bg-sky-700 focus:ring-sky-500 shadow-sm hover:shadow-lg';
      break;
    case 'outline': // Used for secondary CTAs, often on dark or colored backgrounds
      variantStyles = 'border-2 border-current text-current hover:bg-white/10 focus:ring-current'; // Removed shadow-none to allow hover shadow
      break;
    case 'ghost':
      variantStyles = 'text-sky-600 hover:bg-sky-100 focus:ring-sky-500'; // Removed shadow-none
      break;
  }

  let sizeStyles = '';
  switch (size) {
    case 'sm':
      sizeStyles = 'px-4 py-2 text-sm';
      break;
    case 'md':
      sizeStyles = 'px-5 py-2.5 text-base';
      break;
    case 'lg':
      sizeStyles = 'px-8 py-3.5 text-lg';
      break;
    case 'xl':
      sizeStyles = 'px-10 py-4 text-xl';
      break;
  }
  
  const widthStyles = fullWidth ? 'w-full' : '';

  return (
    <button
      className={`${baseStyles} ${variantStyles} ${sizeStyles} ${widthStyles} ${className}`}
      {...props}
    >
      {leftIcon && <span className="mr-2 -ml-1">{leftIcon}</span>}
      {children}
      {rightIcon && <span className="ml-2 -mr-1">{rightIcon}</span>}
    </button>
  );
};

export default Button;