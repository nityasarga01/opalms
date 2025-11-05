
import React from 'react';

interface FeatureCardProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  className?: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, description, className = '' }) => {
  return (
    <div className={`bg-white p-6 sm:p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out flex flex-col items-start text-left h-full border-2 border-transparent hover:border-sky-300 hover:-translate-y-1 ${className}`}>
      {icon && <div className="mb-5">{icon}</div>} {/* Icon container */}
      <h3 className="text-xl sm:text-2xl font-semibold text-sky-700 mb-3">{title}</h3>
      <p className="text-gray-600 text-sm sm:text-base leading-relaxed flex-grow">{description}</p>
    </div>
  );
};

export default FeatureCard;