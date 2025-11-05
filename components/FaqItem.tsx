
import React, { useState } from 'react';
import PlusIcon from './icons/PlusIcon'; // New Icon
import MinusIcon from './icons/MinusIcon'; // New Icon

interface FaqItemProps {
  question: string;
  answer: string;
}

const FaqItem: React.FC<FaqItemProps> = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-gray-200 rounded-lg shadow-sm bg-white">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex justify-between items-center w-full p-5 sm:p-6 text-left focus:outline-none"
        aria-expanded={isOpen}
        aria-controls={`faq-answer-${question.replace(/\s+/g, '-')}`}
      >
        <h3 className="text-md sm:text-lg font-semibold text-gray-800 pr-2">{question}</h3>
        {isOpen ? <MinusIcon className="w-5 h-5 text-sky-600 flex-shrink-0" /> : <PlusIcon className="w-5 h-5 text-sky-600 flex-shrink-0" />}
      </button>
      {isOpen && (
        <div 
          id={`faq-answer-${question.replace(/\s+/g, '-')}`} 
          className="p-5 sm:p-6 pt-0 text-gray-600 leading-relaxed text-sm sm:text-base"
        >
          {answer}
        </div>
      )}
    </div>
  );
};

export default FaqItem;