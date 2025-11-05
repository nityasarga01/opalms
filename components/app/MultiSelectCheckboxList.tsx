

import React, { useState } from 'react';
import ChevronRightIcon from '../icons/ChevronRightIcon';

interface Item {
  id: string;
  name: string;
}

interface MultiSelectCheckboxListProps {
  items: Item[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  placeholder: string;
}

const MultiSelectCheckboxList: React.FC<MultiSelectCheckboxListProps> = ({ items, selectedIds, onSelectionChange, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggleItem = (itemId: string) => {
    const newSelectedIds = selectedIds.includes(itemId)
      ? selectedIds.filter(id => id !== itemId)
      : [...selectedIds, itemId];
    onSelectionChange(newSelectedIds);
  };
  
  const getDisplayValue = () => {
    if (selectedIds.length === 0) return <span className="text-gray-500">{placeholder}</span>;

    const selectedItems = items.filter(item => selectedIds.includes(item.id));
    if (selectedItems.length <= 2) {
      return <span className="text-gray-900">{selectedItems.map(item => item.name).join(', ')}</span>;
    }
    
    const firstTwoNames = selectedItems.slice(0, 2).map(item => item.name).join(', ');
    return <span className="text-gray-900">{`${firstTwoNames}, +${selectedIds.length - 2} more`}</span>;
  };

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-white border border-gray-300 rounded-md shadow-sm pl-3 pr-3 py-2.5 text-left focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm flex justify-between items-center"
        aria-expanded={isOpen}
      >
        <span className="block truncate">
          {getDisplayValue()}
        </span>
        <span className="ml-2 pointer-events-none">
          <ChevronRightIcon className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'transform rotate-90' : ''}`} />
        </span>
      </button>

      {isOpen && (
        <div className="mt-1 w-full bg-slate-50 border border-gray-200 rounded-md shadow-inner">
          <div className="p-2 border-b border-gray-200">
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full px-2 py-1.5 border border-gray-300 rounded-md sm:text-sm"
              autoFocus
            />
          </div>
          <ul className="max-h-48 overflow-auto p-2">
            {filteredItems.map(item => (
              <li key={item.id} className="cursor-pointer select-none relative p-2 rounded-md hover:bg-sky-100" onClick={() => handleToggleItem(item.id)}>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(item.id)}
                    readOnly
                    tabIndex={-1}
                    className="h-4 w-4 rounded border-gray-300 text-sky-600 focus:ring-sky-500 pointer-events-none"
                  />
                  <span className="ml-3 block font-normal text-sm text-gray-800 truncate">{item.name}</span>
                </div>
              </li>
            ))}
             {filteredItems.length === 0 && (
                <li className="text-sm text-gray-500 text-center py-2">No items found.</li>
             )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default MultiSelectCheckboxList;
