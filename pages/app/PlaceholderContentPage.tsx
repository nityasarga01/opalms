
import React from 'react';
import { useLocation } from 'react-router-dom';
import ClockIcon from '../../components/icons/ClockIcon'; // New Clock Icon

const PlaceholderContentPage: React.FC = () => {
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const pageKey = pathSegments.pop() || 'Unknown Page';

  const formatPageTitle = (key: string) => {
    return key
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const pageTitle = formatPageTitle(pageKey);

  return (
    <div className="p-4 md:p-6 lg:p-8 bg-slate-100 h-full flex items-center justify-center">
      <div className="bg-gradient-to-br from-white via-slate-50 to-sky-50 p-6 sm:p-8 md:p-10 rounded-xl shadow-xl text-center flex flex-col items-center justify-center max-w-2xl w-full">
        <ClockIcon className="w-20 h-20 text-sky-400 mb-8" />
        <h1 className="text-3xl md:text-4xl font-bold text-sky-700 mb-3">{pageTitle}</h1>
        <h2 className="text-xl md:text-2xl font-semibold text-yellow-500 mb-5">Coming Soon!</h2>
        <p className="text-gray-600 max-w-md mx-auto mb-2">
          The "{pageTitle}" page is currently under development. Our team is working hard to bring you this feature. Please check back later for updates.
        </p>
        <p className="text-sm text-gray-400 mt-4">
          Current Path: {location.pathname}
        </p>
      </div>
    </div>
  );
};

export default PlaceholderContentPage;
