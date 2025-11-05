import React, { useState, useEffect } from 'react';
import { LogFrame, LogFrameRow, Project, sanitizeProject } from './ProjectFormModal';
import Button from '../Button';
import ArrowLeftIcon from '../icons/ArrowLeftIcon';
import LogFrameRowComponent from './LogFrameRow';
import { analyzeLogFrame } from '../../services/geminiService';
import WandSparklesIcon from '../icons/WandSparklesIcon';
import LoadingSpinner from './LoadingSpinner';
import { renderMarkdown } from '../../utils/markdownRenderer';

interface LogFrameBuilderViewProps {
    initialLogFrame: LogFrame;
    project?: Project;
    onSave: (logframe: LogFrame) => void;
    onBack: () => void;
}

const LogFrameBuilderView: React.FC<LogFrameBuilderViewProps> = ({ initialLogFrame, project, onSave, onBack }) => {
    const [logframe, setLogframe] = useState(initialLogFrame);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<string | null>(null);

    const updateLogFrame = (updatedLogFrame: LogFrame) => {
        setLogframe(updatedLogFrame);
    };
    
    const handleAnalyze = async () => {
        if (!project) return;
        setIsAnalyzing(true);
        setAnalysisResult(null);
        try {
            const result = await analyzeLogFrame(logframe, project.name);
            setAnalysisResult(result);
        } catch (e) {
            setAnalysisResult(`**Error generating analysis:**\n\n${e instanceof Error ? e.message : 'An unknown error occurred.'}`);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const rootRow = logframe.rows.find(r => r.parentId === null);

    return (
        <div className="space-y-4">
             <div className="flex justify-between items-center flex-wrap gap-4">
                <div>
                    <Button variant="ghost" size="sm" onClick={onBack} leftIcon={<ArrowLeftIcon className="w-4 h-4"/>}>Back to List</Button>
                    <h1 className="text-2xl font-bold text-gray-800">{logframe.projectName}: {logframe.title}</h1>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={handleAnalyze} disabled={isAnalyzing} leftIcon={<WandSparklesIcon className="w-5 h-5"/>}>
                        {isAnalyzing ? 'Analyzing...' : 'AI Analyst'}
                    </Button>
                    <Button variant="secondary" onClick={() => onSave(logframe)}>Save & Close</Button>
                </div>
            </div>
            
            {analysisResult && (
                <div className="bg-sky-50 p-4 rounded-lg border border-sky-200">
                    <h3 className="font-semibold text-lg text-sky-800 mb-2">AI LogFrame Analysis</h3>
                    <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: renderMarkdown(analysisResult) }}></div>
                </div>
            )}
            
            <div className="bg-white p-4 rounded-lg shadow-md border border-slate-200">
                {rootRow ? (
                    <LogFrameRowComponent 
                        row={rootRow} 
                        allRows={logframe.rows}
                        setLogframe={setLogframe}
                        level={0}
                        project={project}
                    />
                ) : (
                    <p className="text-center text-gray-500 py-8">LogFrame is empty. Please add a goal.</p>
                )}
            </div>
        </div>
    );
};

export default LogFrameBuilderView;
