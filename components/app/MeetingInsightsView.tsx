
import React, { useState } from 'react';
import { generateMeetingSummary } from '../../services/geminiService';
import Button from '../Button';
import LightBulbIcon from '../icons/LightBulbIcon';
import LoadingSpinner from '../app/LoadingSpinner';
import { useToast } from '../../contexts/ToastContext';
import CopyIcon from '../icons/CopyIcon';
import ClipboardDocumentListIcon from '../icons/ClipboardDocumentListIcon';

interface MeetingSummary {
    title: string;
    discussionPoints: string[];
    decisionsMade: string[];
    actionItems: { item: string; assignee?: string }[];
}


const MeetingInsightsView: React.FC = () => {
    const { showToast } = useToast();
    const [transcript, setTranscript] = useState('');
    const [summary, setSummary] = useState<MeetingSummary | null>(null);
    const [isSummarizing, setIsSummarizing] = useState(false);

    const handleSummarize = async () => {
        if (!transcript.trim()) {
            showToast('Please paste a transcript to summarize.', 'error');
            return;
        }
        setIsSummarizing(true);
        setSummary(null);
        try {
            const result = await generateMeetingSummary(transcript);
            setSummary(result);
            showToast('Meeting summary generated!', 'success');
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Failed to generate summary.', 'error');
        } finally {
            setIsSummarizing(false);
        }
    };
    
    const handleCopy = () => {
        if (!summary) return;
        const text = `
Meeting Summary: ${summary.title}
---
Discussion Points:
${summary.discussionPoints.map(p => `- ${p}`).join('\n')}
---
Decisions Made:
${summary.decisionsMade.map(d => `- ${d}`).join('\n')}
---
Action Items:
${summary.actionItems.map(a => `- ${a.item} (Assignee: ${a.assignee || 'Unassigned'})`).join('\n')}
        `.trim();
        navigator.clipboard.writeText(text).then(() => {
            showToast('Summary copied to clipboard!', 'success');
        });
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Panel */}
            <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Generate Meeting Insights</h2>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="transcript" className="block text-sm font-medium text-gray-700 mb-1">Paste Meeting Transcript</label>
                        <textarea
                            id="transcript"
                            value={transcript}
                            onChange={e => setTranscript(e.target.value)}
                            rows={15}
                            className="w-full p-2 border border-gray-300 rounded-md shadow-sm"
                            placeholder="Paste the full text from your meeting here..."
                        />
                    </div>
                    <Button fullWidth size="lg" onClick={handleSummarize} disabled={isSummarizing} leftIcon={<LightBulbIcon className="w-5 h-5"/>}>
                        {isSummarizing ? 'Analyzing...' : 'Generate Summary'}
                    </Button>
                </div>
            </div>

            {/* Output Panel */}
            <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                <h2 className="text-xl font-bold text-gray-800 mb-4">AI-Generated Summary</h2>
                {isSummarizing && <div className="flex justify-center py-10"><LoadingSpinner text="Generating insights..." /></div>}
                
                {summary && (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-sky-700">{summary.title}</h3>
                            <Button variant="outline" size="sm" onClick={handleCopy} leftIcon={<CopyIcon className="w-4 h-4" />}>Copy</Button>
                        </div>
                        <div>
                            <h4 className="font-semibold text-gray-600">Discussion Points</h4>
                            <ul className="list-disc list-inside text-sm text-gray-700 space-y-1 mt-1">
                                {summary.discussionPoints.map((point, i) => <li key={i}>{point}</li>)}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-gray-600">Decisions Made</h4>
                            <ul className="list-disc list-inside text-sm text-gray-700 space-y-1 mt-1">
                                {summary.decisionsMade.map((decision, i) => <li key={i}>{decision}</li>)}
                            </ul>
                        </div>
                         <div>
                            <h4 className="font-semibold text-gray-600">Action Items</h4>
                            <ul className="space-y-2 mt-1">
                                {summary.actionItems.map((item, i) => (
                                    <li key={i} className="flex items-start p-2 bg-slate-50 rounded-md">
                                        <ClipboardDocumentListIcon className="w-4 h-4 mt-0.5 mr-2 text-gray-500 flex-shrink-0"/>
                                        <span className="text-sm">{item.item} {item.assignee && <strong className="ml-1">({item.assignee})</strong>}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}

                {!summary && !isSummarizing && (
                    <div className="text-center py-10 text-gray-500">
                        <p>Your generated meeting summary will appear here.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MeetingInsightsView;
