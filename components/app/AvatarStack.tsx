

import React from 'react';
import Avatar from './Avatar';
import { User } from '../../contexts/AuthContext';

interface AvatarStackProps {
  users: User[];
  max?: number;
}

const AvatarStack: React.FC<AvatarStackProps> = ({ users, max = 3 }) => {
  const visibleUsers = users.slice(0, max);
  const hiddenCount = users.length - max;

  return (
    <div className="flex items-center -space-x-3">
      {visibleUsers.map(user => (
        <Avatar 
            key={user.id} 
            name={user.fullName}
            imageUrl={user.avatarUrl} 
            className="w-8 h-8 text-xs ring-2 ring-white"
        />
      ))}
      {hiddenCount > 0 && (
        <div 
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold bg-gray-400 ring-2 ring-white"
            title={`${hiddenCount} more attendees`}
        >
          +{hiddenCount}
        </div>
      )}
    </div>
  );
};

export default AvatarStack;
