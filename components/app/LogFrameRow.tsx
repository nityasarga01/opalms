import React, { useState, useMemo } from 'react';
import { LogFrame, LogFrameRow, Project, LogFrameIndicator } from './ProjectFormModal';
import Button from '../Button';
import TrashIcon from '../icons/TrashIcon';
import PlusIcon from '../icons/PlusIcon';
import LightBulbIcon from '../icons/LightBulbIcon';
import LoadingSpinner from './LoadingSpinner';
import { suggestLogFrameIndicators, suggestLogFrameAssumptions } from '../../services/geminiService';
import { useToast } from '../../contexts/ToastContext';
import LogFrameIndicatorEditor from './LogFrameIndicatorEditor';
import MultiSelectCheckboxList from './MultiSelectCheckboxList';

// Helper to find nested children
const findChildren = (rows: LogFrameRow[], parentId: string): LogFrameRow[] => {
    return rows.filter(row => row.parentId === parentId);
};

// Helper for deep updates
const setNestedValue = (obj: any, path: string[], value: any) => {
    let current = obj;
    for (let i = 0; i < path.length - 1; i++) {
        current = current[path[i]];
    }
    current[path[path.length - 1]] = value;
};

const STATUS_OPTIONS: { value: 'Awaiting' | 'On Track' | 'At Risk' | 'Off Track', label: string, color: string }[] = [
    { value: 'Awaiting', label: 'Awaiting', color: 'bg-gray-400' },
    { value: 'On Track', label: 'On Track', color: 'bg-green-500' },
    { value: 'At Risk', label: 'At Risk', color: 'bg-yellow-500' },
    { value: 'Off Track', label: 'Off Track', color: 'bg-red-500' },
];

interface LogFrameRowProps {
    row: LogFrameRow;
    allRows: LogFrameRow[];
    setLogframe: React.Dispatch<React.SetStateAction<LogFrame>>;
    level: number;
    project?: Project;
}

const LogFrameRowComponent: React.FC<LogFrameRowProps> = ({ row, allRows, setLogframe, level, project }) => {
    const { showToast } = useToast();
    const [isLoadingAI, setIsLoadingAI] = useState(false);
    const children = findChildren(allRows, row.id);

    const updateRowField = (field: keyof LogFrameRow, value: any) => {
        setLogframe(prev => ({
            ...prev,
            rows: prev.rows.map(r => r.id === row.id ? { ...r, [field]: value } : r),
        }));
    };
    
    const addRow = (level: 'outcome' | 'output' | 'activity') => {
        const newRow: LogFrameRow = {
            id: `row-${Date.now()}`,
            parentId: row.id,
            level: level,
            summary: '',
            indicators: [],
            assumptions: '',
            status: 'Awaiting',
            linkedTaskIds: [],
        };
        setLogframe(prev => ({ ...prev, rows: [...prev.rows, newRow] }));
    };
    
    const removeRow = () => {
        // Recursively find all children and grandchildren to delete
        const childrenIdsToDelete: string[] = [];
        const findChildrenRecursive = (parentId: string) => {
            const directChildren = allRows.filter(r => r.parentId === parentId);
            directChildren.forEach(child => {
                childrenIdsToDelete.push(child.id);
                findChildrenRecursive(child.id);
            });
        };
        findChildrenRecursive(row.id);
        
        setLogframe(prev => ({ ...prev, rows: prev.rows.filter(r => r.id !== row.id && !childrenIdsToDelete.includes(r.id)) }));
    };

    const handleAISuggestion = async (type: 'indicators' | 'assumptions') => {
        if (!row.summary.trim()) {
            showToast('Please enter a summary for the objective first.', 'info');
            return;
        }
        setIsLoadingAI(true);
        try {
            if (type === 'indicators') {
                const suggestions = await suggestLogFrameIndicators(row.summary);
                const newIndicators: LogFrameIndicator[] = suggestions.map(s => ({id: `ind-${Date.now()}-${Math.random()}`, text: s, meansOfVerification: '', linkedKpiIds: []}));
                updateRowField('indicators', [...row.indicators, ...newIndicators]);
            } else {
                const suggestions = await suggestLogFrameAssumptions(row.summary);
                updateRowField('assumptions', (row.assumptions ? row.assumptions + '\n' : '') + suggestions.join('\n'));
            }
        } catch (e) {
            showToast('Failed to get AI suggestions.', 'error');
        } finally {
            setIsLoadingAI(false);
        }
    };
    
    const projectTasks = project?.tasks.map(t => ({ id: t.id, name: t.title })) || [];
    const taskProgress = useMemo(() => {
        if (!row.linkedTaskIds || row.linkedTaskIds.length === 0 || !project) return 0;
        const linkedTasks = project.tasks.filter(t => row.linkedTaskIds!.includes(t.id));
        if (linkedTasks.length === 0) return 0;
        const completed = linkedTasks.filter(t => t.status === 'Done').length;
        return (completed / linkedTasks.length) * 100;
    }, [row.linkedTaskIds, project]);
    
    const levelStyles = {
        goal: { bg: 'bg-slate-100', text: 'font-bold text-lg', border: 'border-slate-300' },
        outcome: { bg: 'bg-blue-50', text: 'font-semibold', border: 'border-blue-200' },
        output: { bg: 'bg-green-50', text: 'font-medium', border: 'border-green-200' },
        activity: { bg: 'bg-white', text: 'font-normal', border: 'border-gray-200' },
    };
    
    const { bg, text, border } = levelStyles[row.level];
    
    const statusColor = STATUS_OPTIONS.find(s => s.value === (row.status || 'Awaiting'))?.color || 'bg-gray-400';

    return (
        <div className={`p-4 border-l-4 rounded-r-md mb-4 ${bg} ${border}`} style={{ marginLeft: `${level * 20}px`}}>
            {/* Header */}
            <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 text-xs uppercase font-bold text-gray-600 border rounded-full bg-white`}>{row.level}</span>
                     {row.level !== 'goal' && (
                        <select
                            value={row.status || 'Awaiting'}
                            onChange={e => updateRowField('status', e.target.value)}
                            className={`pl-2 pr-7 py-0.5 border-0 rounded-full text-xs font-semibold text-white focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 ${statusColor}`}
                        >
                            {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value} className="bg-white text-black">{opt.label}</option>)}
                        </select>
                     )}
                </div>
                {row.level !== 'goal' && <Button variant="ghost" size="sm" onClick={removeRow} className="p-1 -mr-2 text-red-400 hover:bg-red-100"><TrashIcon className="w-4 h-4"/></Button>}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Left Column */}
                <div className="space-y-4">
                    <div>
                        <label className="text-sm font-semibold text-gray-700">Narrative Summary</label>
                        <textarea value={row.summary} onChange={e => updateRowField('summary', e.target.value)} rows={3} placeholder={`Enter ${row.level} summary...`} className={`w-full mt-1 p-2 border rounded-md text-sm ${text}`} />
                    </div>

                    {row.level !== 'activity' && (
                         <div>
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-semibold text-gray-700">Objectively Verifiable Indicators (OVIs)</label>
                                <Button variant="ghost" size="sm" onClick={() => handleAISuggestion('indicators')} disabled={isLoadingAI || !row.summary} leftIcon={<LightBulbIcon className="w-4 h-4" />}>Suggest</Button>
                            </div>
                            <div className="space-y-2 mt-1">
                                {row.indicators.map((indicator, index) => (
                                    <LogFrameIndicatorEditor 
                                        key={indicator.id}
                                        indicator={indicator}
                                        projectKpis={project?.kpis || []}
                                        onUpdate={updatedIndicator => updateRowField('indicators', row.indicators.map(i => i.id === indicator.id ? updatedIndicator : i))}
                                        onRemove={() => updateRowField('indicators', row.indicators.filter(i => i.id !== indicator.id))}
                                    />
                                ))}
                                <Button size="sm" variant="outline" onClick={() => updateRowField('indicators', [...row.indicators, {id: `ind-${Date.now()}`, text: '', meansOfVerification: '', linkedKpiIds: []}])} leftIcon={<PlusIcon className="w-4 h-4" />}>Add Indicator</Button>
                            </div>
                        </div>
                    )}
                    
                     {row.level === 'activity' && (
                        <div>
                           <label className="text-sm font-semibold text-gray-700">Link Tasks</label>
                           <MultiSelectCheckboxList items={projectTasks} selectedIds={row.linkedTaskIds || []} onSelectionChange={(ids) => updateRowField('linkedTaskIds', ids)} placeholder="Select tasks..."/>
                           {(row.linkedTaskIds || []).length > 0 && (
                               <div className="mt-2">
                                   <div className="flex justify-between text-xs mb-1"><span>Task Progress</span><span>{taskProgress.toFixed(0)}%</span></div>
                                   <div className="w-full bg-slate-200 rounded-full h-2"><div className="bg-purple-600 h-2 rounded-full" style={{ width: `${taskProgress}%` }}></div></div>
                               </div>
                           )}
                        </div>
                     )}

                </div>
                {/* Right Column */}
                <div>
                     <div className="flex justify-between items-center">
                        <label className="text-sm font-semibold text-gray-700">Assumptions & Risks</label>
                        {row.level !== 'activity' && <Button variant="ghost" size="sm" onClick={() => handleAISuggestion('assumptions')} disabled={isLoadingAI || !row.summary} leftIcon={<LightBulbIcon className="w-4 h-4" />}>Suggest</Button>}
                    </div>
                    <textarea value={row.assumptions} onChange={e => updateRowField('assumptions', e.target.value)} rows={row.level === 'activity' ? 12 : 5} placeholder={`Enter assumptions for achieving the ${row.level}...`} className="w-full mt-1 p-2 border rounded-md text-sm" />
                </div>
            </div>

            {/* Add Child Buttons */}
             <div className="mt-3 text-right">
                 {row.level === 'goal' && <Button size="sm" variant="outline" onClick={() => addRow('outcome')} leftIcon={<PlusIcon className="w-4 h-4" />}>Add Outcome</Button>}
                 {row.level === 'outcome' && <Button size="sm" variant="outline" onClick={() => addRow('output')} leftIcon={<PlusIcon className="w-4 h-4" />}>Add Output</Button>}
                 {row.level === 'output' && <Button size="sm" variant="outline" onClick={() => addRow('activity')} leftIcon={<PlusIcon className="w-4 h-4" />}>Add Activity</Button>}
            </div>

            {/* Child Rows */}
            <div className="mt-4">
                {children.map(child => <LogFrameRowComponent key={child.id} row={child} allRows={allRows} setLogframe={setLogframe} level={level + 1} project={project}/>)}
            </div>
        </div>
    );
};

export default LogFrameRowComponent;
