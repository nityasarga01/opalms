

import React, { useState, useEffect, useCallback } from 'react';
import Button from '../Button';
import PlusIcon from '../icons/PlusIcon';
import KnowledgeArticleFormModal, { KnowledgeArticle } from './KnowledgeArticleFormModal';
import { formatDistanceToNow } from 'date-fns';
import DocumentTextIcon from '../icons/DocumentTextIcon';


interface KnowledgeBaseWidgetProps {
    onNavigate: () => void;
}

const KnowledgeBaseWidget: React.FC<KnowledgeBaseWidgetProps> = ({ onNavigate }) => {
    const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const loadArticles = useCallback(() => {
        const saved = localStorage.getItem('opaims-knowledge-articles');
        if (saved) {
            setArticles(JSON.parse(saved));
        } else {
             const initialArticles: KnowledgeArticle[] = [{
                id: 'kb-1',
                title: 'Onboarding Guide for New Team Members',
                content: 'This document contains all the necessary steps and links for new team members to get started with OPAIMS and our internal processes.',
                author: 'Amit Dagar',
                createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
            }];
            setArticles(initialArticles);
            localStorage.setItem('opaims-knowledge-articles', JSON.stringify(initialArticles));
        }
    }, []);

    useEffect(() => {
        loadArticles();
    }, [loadArticles]);

    const handleSaveArticle = (data: Omit<KnowledgeArticle, 'id'> | KnowledgeArticle) => {
        let updatedArticles;
        if ('id' in data) {
            updatedArticles = articles.map(a => a.id === data.id ? data : a);
        } else {
            const newArticle = { ...data, id: `kb-${Date.now()}` };
            updatedArticles = [newArticle, ...articles];
        }
        setArticles(updatedArticles);
        localStorage.setItem('opaims-knowledge-articles', JSON.stringify(updatedArticles));
        setIsModalOpen(false);
    };
    
    const sortedArticles = articles.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0,3);

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4 text-lg border-b pb-2">
                <h2 className="font-semibold text-gray-700 flex items-center"><DocumentTextIcon className="w-5 h-5 mr-2 text-gray-400"/>Knowledge Base</h2>
                <Button variant="ghost" size="sm" onClick={() => setIsModalOpen(true)} leftIcon={<PlusIcon className="w-4 h-4"/>}>
                    Add
                </Button>
            </div>
            {sortedArticles.length === 0 ? (
                <div className="text-center py-8 text-sm text-gray-500">No knowledge articles saved.</div>
            ) : (
                <ul className="space-y-4">
                    {sortedArticles.map(item => (
                        <li key={item.id}>
                            <p className="font-semibold text-sky-700 text-sm">{item.title}</p>
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.content}</p>
                            <p className="text-xs text-gray-400 mt-2 text-right">
                                By {item.author} • {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                            </p>
                        </li>
                    ))}
                </ul>
            )}
            <div className="mt-4 pt-4 border-t text-center">
                <button onClick={onNavigate} className="text-sm font-medium text-sky-600 hover:underline">
                    View All Articles
                </button>
            </div>
             {isModalOpen && (
                <KnowledgeArticleFormModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveArticle}
                />
            )}
        </div>
    );
};

export default KnowledgeBaseWidget;
