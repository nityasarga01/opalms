
import React from 'react';

interface TabButtonProps {
    label: string;
    isActive: boolean;
    onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ label, isActive, onClick }) => {
    return (
        <button
            onClick={onClick}
            className={`whitespace-nowrap py-3 px-4 text-sm font-medium transition-colors duration-150
                ${
                    isActive
                        ? 'border-b-2 border-sky-500 text-sky-600'
                        : 'border-b-2 border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }
            `}
            aria-current={isActive ? 'page' : undefined}
        >
            {label}
        </button>
    );
};

export default TabButton;
