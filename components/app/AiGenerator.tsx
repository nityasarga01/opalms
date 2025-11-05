
import React, { useState } from 'react';
import Button from '../Button';
import LoadingSpinner from './LoadingSpinner';
import { renderMarkdown } from '../../utils/markdownRenderer';
import { useToast } from '../../contexts/ToastContext';
import CopyIcon from '../icons/CopyIcon';
import ShareIcon from '../icons/ShareIcon';

interface AiGeneratorProps {
  title: string;
  existingContent: string | undefined;
  onGenerate: (customPrompt: string) => Promise<void>;
  isGenerating: boolean;
  onClose: () => void;
  isPost?: boolean;
}

const AiGenerator: React.FC<AiGeneratorProps> = ({ title, existingContent, onGenerate, isGenerating, onClose, isPost = false }) => {
    const { showToast } = useToast();
    const [customPrompt, setCustomPrompt] = useState('');

    const handleCopy = () => {
        if (!existingContent) return;
        navigator.clipboard.writeText(existingContent)
            .then(() => showToast('Content copied to clipboard!', 'success'))
            .catch(() => showToast('Failed to copy content.', 'error'));
    };
    
    const handleShare = async () => {
        if (!existingContent) return;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: title,
                    text: existingContent,
                });
            } catch (error) {
                // User cancellation is not an error, so we don't show a toast.
                console.log('Sharing failed or was cancelled.', error);
            }
        } else {
            showToast('Web Share API is not supported in your browser.', 'info');
        }
    };

    return (
        <div className="mt-3 p-4 border rounded-md bg-white shadow-inner">
            <h5 className="font-semibold text-gray-700">{title}</h5>
            {isGenerating && <div className="py-8"><LoadingSpinner text="Generating content..."/></div>}
            {!isGenerating && existingContent && (
                 <div className="mt-2 border rounded-md bg-slate-50">
                    <div className={`p-3 ${isPost ? 'whitespace-pre-wrap font-sans' : 'prose prose-sm max-w-none'}`}>
                        {isPost ? existingContent : <div dangerouslySetInnerHTML={{ __html: renderMarkdown(existingContent) }} />}
                    </div>
                    <div className="p-2 border-t bg-slate-100 flex items-center justify-end space-x-2">
                        <Button variant="ghost" size="sm" onClick={handleCopy} leftIcon={<CopyIcon className="w-4 h-4"/>}>Copy</Button>
                        {navigator.share && <Button variant="ghost" size="sm" onClick={handleShare} leftIcon={<ShareIcon className="w-4 h-4"/>}>Share</Button>}
                    </div>
                 </div>
            )}
            <div className="mt-4">
                <label htmlFor="custom-prompt" className="text-xs font-medium text-gray-600">Add custom instructions (optional)</label>
                <textarea 
                    id="custom-prompt"
                    value={customPrompt} 
                    onChange={e => setCustomPrompt(e.target.value)} 
                    placeholder="e.g., 'Make it more formal', 'focus on the numbers'..."
                    className="w-full text-sm mt-1 p-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500"
                    rows={2}
                />
            </div>
            <div className="text-right mt-3 flex justify-end items-center gap-3">
                 <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
                <Button onClick={() => onGenerate(customPrompt)} disabled={isGenerating} size="sm" variant="secondary">
                    {existingContent ? 'Regenerate' : 'Generate'}
                </Button>
            </div>
        </div>
    );
};

export default AiGenerator;
