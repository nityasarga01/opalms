
import React from 'react';

interface PlaceholderIconProps {
  className?: string;
}

const PlaceholderIcon: React.FC<PlaceholderIconProps> = ({ className = 'bg-sky-100 text-sky-600' }) => {
  return (
    <div className={`w-16 h-16 rounded-full flex items-center justify-center ${className}`}>
      <svg className="w-8 h-8" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" stroke="currentColor">
        <path d="M9.75 3.104v5.714c0 .921.743 1.664 1.664 1.664h1.162c.921 0 1.664-.743 1.664-1.664V3.104M1.636 14.126c.414-.414.828-.828 1.242-1.242.414-.414.828-.828 1.242-1.242M1.636 20.874c.414.414.828.828 1.242 1.242.414.414.828.828 1.242 1.242M22.364 14.126c-.414-.414-.828-.828-1.242-1.242-.414-.414-.828-.828-1.242-1.242M22.364 20.874c-.414.414-.828.828-1.242 1.242-.414.414-.828.828-1.242 1.242M12 21a9 9 0 110-18 9 9 0 010 18z"></path> {/* Abstract gear/data shape */}
      </svg>
    </div>
  );
};

export default PlaceholderIcon;