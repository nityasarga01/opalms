
import React from 'react';

interface TestimonialCardProps {
  quote: string;
  name: string;
  title: string;
  imageUrl?: string;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({ quote, name, title, imageUrl }) => {
  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg flex flex-col h-full text-center sm:text-left border border-transparent hover:border-slate-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <p className="text-gray-600 italic leading-relaxed mb-6 flex-grow">"{quote}"</p>
      <div className="flex items-center justify-center sm:justify-start">
        {imageUrl && (
          <img 
            src={imageUrl} 
            alt={name} 
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full mr-4 object-cover shadow-sm" 
          />
        )}
        <div>
          <h4 className="text-lg font-semibold text-sky-700">{name}</h4>
          <p className="text-sm text-gray-500">{title}</p>
        </div>
      </div>
    </div>
  );
};

export default TestimonialCard;