import React, { useState } from 'react';
import { MOU } from './ProjectFormModal';
import Button from '../Button';

interface MouNotesProps {
    mou: MOU;
    onSave: (notes: string) => void;
}

const MouNotes: React.FC<MouNotesProps> = ({ mou, onSave }) => {
    const [notes, setNotes] = useState(mou.notes || '');
    const [isEditing, setIsEditing] = useState(false);
    
    const handleSave = () => {
        onSave(notes);
        setIsEditing(false);
    }

    return (
        <div>
            <h3 className="font-semibold text-gray-700 mb-3">Notes & Suggestions</h3>
            <div className="bg-slate-50 border rounded-md p-3">
                <textarea
                    value={notes}
                    onChange={e => {
                        setNotes(e.target.value);
                        if (!isEditing) setIsEditing(true);
                    }}
                    rows={6}
                    placeholder="Add any notes, suggestions, or corrective action plans related to this partnership..."
                    className="w-full p-2 border border-transparent focus:border-slate-300 rounded-md bg-transparent focus:bg-white focus:ring-1 focus:ring-sky-500 transition-all text-sm"
                />
                {isEditing && (
                    <div className="text-right mt-2">
                        <Button size="sm" variant="secondary" onClick={handleSave}>Save Notes</Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MouNotes;
