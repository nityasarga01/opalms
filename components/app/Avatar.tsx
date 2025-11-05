
import React from 'react';

interface AvatarProps {
  name: string;
  imageUrl?: string;
  className?: string;
}

const COLORS = [
  'bg-red-500', 'bg-yellow-500', 'bg-green-500', 'bg-blue-500', 
  'bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 'bg-sky-500',
  'bg-teal-500', 'bg-orange-500'
];

const getInitials = (name: string): string => {
    if (!name) return '?';
    const names = name.split(' ');
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
};

const getColorFromName = (name: string): string => {
    if (!name) return COLORS[0];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return COLORS[Math.abs(hash % COLORS.length)];
};


const Avatar: React.FC<AvatarProps> = ({ name, imageUrl, className = '' }) => {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name || 'Avatar'}
        className={`rounded-full object-cover ${className}`}
      />
    );
  }
  
  const bgColor = getColorFromName(name);
  const initials = getInitials(name);
  
  return (
    <div 
        className={`rounded-full flex items-center justify-center text-white font-bold ${bgColor} ${className}`}
        title={name}
    >
      {initials}
    </div>
  );
};

export default Avatar;
