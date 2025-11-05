
import React from 'react';

interface FilterButtonProps {
    label: string;
    isActive: boolean;
    onClick: () => void;
}

const FilterButton: React.FC<FilterButtonProps> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors
            ${isActive
                ? 'bg-sky-600 text-white shadow'
                : 'bg-white text-gray-600 hover:bg-slate-100'
            }
        `}
    >
        {label}
    </button>
);

export default FilterButton;
