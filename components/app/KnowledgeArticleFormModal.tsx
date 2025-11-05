

import React, { useState, useEffect } from 'react';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import LightBulbIcon from '../icons/LightBulbIcon';
import { generateMeetingSummary } from '../../services/geminiService';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';


export interface KnowledgeArticle {
    id: string;
    title: string;
    content: string;
    author: string;
    createdAt: string;
}

interface KnowledgeArticleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (article: Omit<KnowledgeArticle, 'id'> | KnowledgeArticle) => void;
  articleData?: KnowledgeArticle | null;
}

const KnowledgeArticleFormModal: React.FC<KnowledgeArticleFormModalProps> = ({ isOpen, onClose, onSave, articleData }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [transcript, setTranscript] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);

  useEffect(() => {
    if (isOpen && articleData) {
      setTitle(articleData.title);
      setContent(articleData.content);
    } else {
      setTitle('');
      setContent('');
      setTranscript('');
    }
  }, [isOpen, articleData]);

  const handleSummarize = async () => {
    if (!transcript.trim()) {
      showToast("Please paste some text to summarize.", 'info');
      return;
    }
    setIsSummarizing(true);
    try {
      // Re-using meeting summary as it's a good general text summarizer
      const result = await generateMeetingSummary(transcript);
      let summaryText = `**Discussion Points:**\n${result.discussionPoints.map(p => `- ${p}`).join('\n')}\n\n`;
      if (result.decisionsMade.length > 0) {
        summaryText += `**Key Decisions:**\n${result.decisionsMade.map(d => `- ${d}`).join('\n')}\n\n`;
      }
      if (result.actionItems.length > 0) {
        summaryText += `**Action Items:**\n${result.actionItems.map(a => `- ${a.item}${a.assignee ? ` (${a.assignee})` : ''}`).join('\n')}`;
      }
      setContent(summaryText);
      showToast("Content summarized successfully!", 'success');
    } catch (error) {
      showToast("Failed to generate summary.", 'error');
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !user) {
      alert("Title, content, and a logged-in user are required.");
      return;
    }

    if (articleData) { // Editing
        const updatedArticle = { ...articleData, title, content };
        onSave(updatedArticle);
    } else { // Creating new
        const newArticleData: Omit<KnowledgeArticle, 'id'> = {
            title,
            content,
            author: user.fullName,
            createdAt: new Date().toISOString(),
        };
        onSave(newArticleData);
    }
    // Reset form
    setTitle('');
    setContent('');
    setTranscript('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[80]">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold text-gray-800">{articleData ? 'Edit Article' : 'New Knowledge Article'}</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200">
            <CloseIcon className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} id="kb-form" className="p-6 space-y-4 overflow-y-auto">
            {/* AI Summarizer Section */}
           <div className="p-4 bg-sky-50 border border-sky-200 rounded-lg">
                <h3 className="text-lg font-semibold text-sky-700 mb-2">Summarize with AI</h3>
                <p className="text-sm text-gray-600 mb-2">Paste a meeting transcript or any long text below to have AI summarize it into the content field.</p>
                <textarea
                    value={transcript}
                    onChange={e => setTranscript(e.target.value)}
                    rows={4}
                    placeholder="Paste your raw text here..."
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500"
                />
                <div className="text-right mt-2">
                    <Button type="button" variant="secondary" size="sm" onClick={handleSummarize} disabled={isSummarizing} leftIcon={<LightBulbIcon className="w-4 h-4" />}>
                        {isSummarizing ? 'Summarizing...' : 'Generate Summary'}
                    </Button>
                </div>
           </div>

          <div>
            <label htmlFor="kb-title" className="block text-sm font-medium text-gray-700 mb-1">Article Title <span className="text-red-500">*</span></label>
            <input
              id="kb-title"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500"
            />
          </div>
          <div>
            <label htmlFor="kb-content" className="block text-sm font-medium text-gray-700 mb-1">Content <span className="text-red-500">*</span></label>
            <textarea
              id="kb-content"
              value={content}
              onChange={e => setContent(e.target.value)}
              rows={8}
              required
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500"
              placeholder="Write your article content here, or use the AI summarizer above."
            />
          </div>
        </form>
        <div className="p-4 bg-slate-50 flex justify-end space-x-3 mt-auto">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="secondary" form="kb-form">{articleData ? 'Save Changes' : 'Save Article'}</Button>
        </div>
      </div>
    </div>
  );
};

export default KnowledgeArticleFormModal;
