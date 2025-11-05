
import React, { useState, useEffect, useCallback } from 'react';
import Button from '../Button';
import PlusIcon from '../icons/PlusIcon';
import KnowledgeArticleFormModal, { KnowledgeArticle } from './KnowledgeArticleFormModal';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { format } from 'date-fns';
import { renderMarkdown } from '../../utils/markdownRenderer';

const KnowledgeBaseView: React.FC = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingArticle, setEditingArticle] = useState<KnowledgeArticle | null>(null);
    const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticle | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const loadArticles = useCallback(() => {
        const saved = localStorage.getItem('opaims-knowledge-articles');
        if (saved) {
            setArticles(JSON.parse(saved).sort((a: KnowledgeArticle, b: KnowledgeArticle) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        }
    }, []);

    useEffect(() => {
        loadArticles();
    }, [loadArticles]);

    const handleSaveArticle = (data: Omit<KnowledgeArticle, 'id'> | KnowledgeArticle) => {
        let updatedArticles;
        if ('id' in data) {
            updatedArticles = articles.map(a => a.id === data.id ? data : a);
            showToast('Article updated!', 'success');
        } else {
            const newArticle: KnowledgeArticle = { ...data, id: `kb-${Date.now()}` };
            updatedArticles = [newArticle, ...articles];
            showToast('Article created!', 'success');
        }
        setArticles(updatedArticles.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        localStorage.setItem('opaims-knowledge-articles', JSON.stringify(updatedArticles));
        setIsFormModalOpen(false);
        setEditingArticle(null);
    };

    const handleOpenForm = (article?: KnowledgeArticle) => {
        setEditingArticle(article || null);
        setIsFormModalOpen(true);
    };

    const filteredArticles = articles.filter(a => 
        a.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        a.content.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    useEffect(() => {
        if (!selectedArticle && filteredArticles.length > 0) {
            setSelectedArticle(filteredArticles[0]);
        }
        if (selectedArticle && !filteredArticles.find(a => a.id === selectedArticle.id)) {
            setSelectedArticle(filteredArticles[0] || null);
        }
    }, [filteredArticles, selectedArticle]);


    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
            {/* Article List */}
            <div className="lg:col-span-1 bg-white p-4 rounded-lg shadow-md border border-slate-200 flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-800">Articles</h2>
                    <Button variant="secondary" size="sm" onClick={() => handleOpenForm()} leftIcon={<PlusIcon className="w-4 h-4"/>}>New</Button>
                </div>
                <input type="search" placeholder="Search articles..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full p-2 border rounded-md mb-4"/>
                <div className="flex-grow overflow-y-auto pr-2 space-y-2">
                    {filteredArticles.map(article => (
                        <button key={article.id} onClick={() => setSelectedArticle(article)} className={`w-full text-left p-3 rounded-lg ${selectedArticle?.id === article.id ? 'bg-sky-100' : 'hover:bg-slate-50'}`}>
                            <p className={`font-semibold ${selectedArticle?.id === article.id ? 'text-sky-700' : 'text-gray-800'}`}>{article.title}</p>
                            <p className="text-xs text-gray-500 mt-1">By {article.author} • {format(new Date(article.createdAt), 'dd MMM yyyy')}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Article Content */}
            <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md border border-slate-200 overflow-y-auto">
                {selectedArticle ? (
                    <div>
                        <div className="flex justify-between items-start">
                            <h1 className="text-2xl font-bold text-gray-800 mb-2">{selectedArticle.title}</h1>
                            <Button variant="outline" size="sm" onClick={() => handleOpenForm(selectedArticle)}>Edit</Button>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">By {selectedArticle.author} on {format(new Date(selectedArticle.createdAt), 'PPP')}</p>
                        <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: renderMarkdown(selectedArticle.content) }}></div>
                    </div>
                ) : (
                     <div className="text-center py-20 text-gray-500">Select an article to read or create a new one.</div>
                )}
            </div>

            {isFormModalOpen && (
                <KnowledgeArticleFormModal
                    isOpen={isFormModalOpen}
                    onClose={() => setIsFormModalOpen(false)}
                    onSave={handleSaveArticle}
                    articleData={editingArticle}
                />
            )}
        </div>
    );
};

export default KnowledgeBaseView;
