
import React from 'react';
import Button from './Button';
import CheckCircleIcon from './icons/CheckCircleIcon';
import type { PricingPlan } from '../services/platformContentService';

interface PricingCardProps {
  plan: PricingPlan;
}

const PricingCard: React.FC<PricingCardProps> = ({ plan }) => {
  const { 
    planName, 
    audience, 
    priceINR, 
    priceUSD, 
    priceFrequency = "/mo", 
    features, 
    ctaText, 
    isFeatured = false 
  } = plan;

  const price = `${priceINR} / ${priceUSD}`;

  const cardClasses = `p-6 sm:p-8 rounded-xl shadow-lg flex flex-col h-full relative transition-all duration-300 ease-in-out ${
    isFeatured ? 'bg-sky-600 text-white transform lg:scale-105 z-10' : 'bg-white text-gray-800 border border-gray-200 hover:shadow-2xl hover:-translate-y-1'
  }`;
  const titleColor = isFeatured ? 'text-white' : 'text-sky-700';
  const textColor = isFeatured ? 'text-sky-100' : 'text-gray-600';
  const priceColor = isFeatured ? 'text-yellow-400' : 'text-sky-600';
  const featureIconColor = isFeatured ? 'text-yellow-400' : 'text-green-500';

  let planDescription = "A great plan to get started.";
  if (planName.toLowerCase().includes("starter")) {
    planDescription = "Ideal for growing organizations ready to scale.";
  } else if (planName.toLowerCase().includes("professional")) {
    planDescription = "Comprehensive solution for established entities.";
  }


  return (
    <div className={cardClasses}>
      {isFeatured && (
        <div className="text-center text-sm font-semibold bg-yellow-400 text-black py-1.5 px-4 rounded-full absolute -top-4 left-1/2 -translate-x-1/2 shadow-lg">
          Most Popular
        </div>
      )}
      <h3 className={`text-xs font-semibold uppercase tracking-wider mb-1 ${isFeatured ? 'text-sky-200' : 'text-gray-500'}`}>{audience}</h3>
      <h2 className={`text-2xl sm:text-3xl font-bold mb-2 ${titleColor}`}>{planName}</h2>
      
      <div className="my-4">
        <span className={`text-3xl sm:text-4xl font-extrabold ${priceColor}`}>{price}</span>
        {price !== "Contact Us" && !price.toLowerCase().includes("free") && <span className={`text-md font-medium ml-1 ${textColor}`}>{priceFrequency}</span>}
      </div>
      
      <p className={`mb-6 text-sm ${textColor}`}>
        {planDescription}
      </p>

      <ul className="space-y-3 mb-8 flex-grow">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start">
            <CheckCircleIcon className={`w-5 h-5 mr-2.5 mt-0.5 flex-shrink-0 ${featureIconColor}`} />
            <span className={textColor}>{feature}</span>
          </li>
        ))}
      </ul>
      <Button 
        variant={isFeatured ? 'primary' : 'secondary'} 
        fullWidth 
        size="lg"
        className={`${isFeatured ? 'bg-yellow-400 hover:bg-yellow-300 text-black' : 'hover:bg-sky-700'} mt-auto`}
        onClick={() => console.log(`${ctaText} for ${planName} clicked`)} 
      >
        {ctaText}
      </Button>
    </div>
  );
};

export default PricingCard;