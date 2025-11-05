import React, { useState } from 'react';
import PlusIcon from '../icons/PlusIcon';
import XIcon from '../icons/XIcon';
import Button from '../Button';

interface CategorySelectorProps {
    predefinedCategories: string[];
    selectedCategories: string[];
    onSelectionChange: (categories: string[]) => void;
}

const CategorySelector: React.FC<CategorySelectorProps> = ({
    predefinedCategories,
    selectedCategories,
    onSelectionChange,
}) => {
    const [customCategory, setCustomCategory] = useState('');

    const handleToggle = (category: string) => {
        const newSelection = selectedCategories.includes(category)
            ? selectedCategories.filter(c => c !== category)
            : [...selectedCategories, category];
        onSelectionChange(newSelection);
    };

    const handleAddCustom = () => {
        const trimmed = customCategory.trim();
        if (trimmed && !selectedCategories.includes(trimmed)) {
            onSelectionChange([...selectedCategories, trimmed]);
            setCustomCategory('');
        }
    };

    const handleRemove = (category: string) => {
        onSelectionChange(selectedCategories.filter(c => c !== category));
    };

    return (
        <div>
            <div className="flex flex-wrap gap-2 mb-3">
                {selectedCategories.map(category => (
                    <div key={category} className="flex items-center bg-sky-100 text-sky-800 text-sm font-medium px-2.5 py-1 rounded-full">
                        <span>{category}</span>
                        <button type="button" onClick={() => handleRemove(category)} className="ml-1.5 -mr-1 p-0.5 rounded-full hover:bg-sky-200">
                            <XIcon className="w-3 h-3" />
                        </button>
                    </div>
                ))}
            </div>

            <div className="p-3 border rounded-md bg-slate-50">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {predefinedCategories.map(category => (
                        <label key={category} className="flex items-center space-x-2 p-2 rounded-md hover:bg-slate-100 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedCategories.includes(category)}
                                onChange={() => handleToggle(category)}
                                className="h-4 w-4 rounded border-gray-300 text-sky-600 focus:ring-sky-500"
                            />
                            <span className="text-sm text-gray-700">{category}</span>
                        </label>
                    ))}
                </div>
                <div className="mt-3 pt-3 border-t">
                     <div className="flex items-center gap-2">
                        <input
                            type="text"
                            value={customCategory}
                            onChange={e => setCustomCategory(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddCustom(); } }}
                            placeholder="Add a custom category..."
                            className="flex-grow p-2 border border-gray-300 rounded-md text-sm"
                        />
                        <Button type="button" size="sm" onClick={handleAddCustom} leftIcon={<PlusIcon className="w-4 h-4"/>}>
                            Add
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CategorySelector;