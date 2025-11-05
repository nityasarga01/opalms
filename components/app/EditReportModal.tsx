
import React, { useState, useEffect } from 'react';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import { renderMarkdown } from '../../utils/markdownRenderer';
import { useToast } from '../../contexts/ToastContext';
import CopyIcon from '../icons/CopyIcon';
import PrintIcon from '../icons/PrintIcon';
import LoadingSpinner from './LoadingSpinner';

interface SavedReport {
  id: string;
  title: string;
  content: string;
  // other fields are not needed for editing
}

interface EditReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: SavedReport;
  onSave: (updatedReport: SavedReport) => void;
  isGenerating: boolean;
}

const EditReportModal: React.FC<EditReportModalProps> = ({ isOpen, onClose, report, onSave, isGenerating }) => {
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (report) {
      setTitle(report.title);
      setContent(report.content);
    }
  }, [report]);

  const handleSave = () => {
    onSave({ ...report, title, content });
  };
  
  const handleCopy = () => {
      if (!content) return;
      // Basic markdown to text conversion
      const plainText = content
          .replace(/### (.*)/g, '\n--- $1 ---\n')
          .replace(/#### (.*)/g, '\n$1\n')
          .replace(/\*\*(.*?)\*\*/g, '$1')
          .replace(/\*(.*?)\*/g, '$1')
          .replace(/\|---*\|/g, '')
          .replace(/\|/g, '\t')
          .replace(/<\/?[^>]+(>|$)/g, "");

      navigator.clipboard.writeText(plainText.trim()).then(() => {
          showToast('Report text copied to clipboard!', 'success');
      }, () => {
          showToast('Failed to copy report text.', 'error');
      });
  };

  const handlePrint = () => {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
          printWindow.document.write('<html><head>');
          printWindow.document.write(`<title>${title}</title>`);
          printWindow.document.write('<style>');
          printWindow.document.write(`
              body { font-family: sans-serif; line-height: 1.5; color: #333; }
              .prose { max-width: 100%; }
              .prose h1, .prose h2, .prose h3, .prose h4 { color: #111; }
              .prose h1 { font-size: 2rem; }
              .prose h2 { font-size: 1.5rem; margin-top: 2rem; margin-bottom: 1rem; border-bottom: 1px solid #ddd; padding-bottom: 0.5rem; }
              .prose h3 { font-size: 1.25rem; margin-top: 1.5rem; margin-bottom: 0.5rem; }
              .prose p, .prose ul, .prose ol { margin-bottom: 1rem; }
              .prose table { border-collapse: collapse; width: 100%; margin-bottom: 1rem; page-break-inside: avoid; }
              .prose th, .prose td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              .prose th { background-color: #f2f2f2; }
              @media print { body { -webkit-print-color-adjust: exact; } }
          `);
          printWindow.document.write('</style>');
          printWindow.document.write('</head><body>');
          printWindow.document.write(`<div class="prose">${renderMarkdown(content)}</div>`);
          printWindow.document.write('</body></html>');
          printWindow.document.close();
          printWindow.focus();
          setTimeout(() => {
              printWindow.print();
              printWindow.close();
          }, 250);
      } else {
          showToast('Could not open print window. Please check your browser settings.', 'error');
      }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[70]">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b">
          <input 
            type="text" 
            value={title} 
            onChange={e => setTitle(e.target.value)} 
            className="text-lg font-semibold w-full border-b-2 border-transparent focus:outline-none focus:border-sky-500"
          />
          <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200 ml-4"><CloseIcon className="w-6 h-6"/></button>
        </div>
        <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-200 overflow-hidden">
           <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            className="w-full h-full p-4 border-none focus:ring-1 focus:ring-sky-500 font-mono text-sm resize-none"
            placeholder="Start writing your report in Markdown..."
          />
          <div className="w-full h-full bg-slate-50 p-4 overflow-y-auto">
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center h-full"><LoadingSpinner text="Generating report..." /></div>
            ) : (
              <div
                className="prose prose-sm max-w-none prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
              />
            )}
          </div>
        </div>
        <div className="p-4 bg-slate-100 flex justify-between items-center mt-auto border-t">
            <div className="space-x-2">
                 <Button variant="outline" onClick={handleCopy} leftIcon={<CopyIcon className="w-4 h-4" />}>Copy</Button>
                 <Button variant="outline" onClick={handlePrint} leftIcon={<PrintIcon className="w-4 h-4" />}>Print</Button>
            </div>
            <div className="space-x-2">
                <Button variant="outline" onClick={onClose}>Close</Button>
                <Button variant="secondary" onClick={handleSave}>Save to Library</Button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default EditReportModal;
