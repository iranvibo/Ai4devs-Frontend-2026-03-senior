import React, { useState } from 'react';
import CandidateCard, { Candidate } from './CandidateCard';

export interface InterviewStep {
    id: number;
    interviewFlowId: number;
    interviewTypeId: number;
    name: string;
    orderIndex: number;
}

interface KanbanColumnProps {
    step: InterviewStep;
    candidates: Candidate[];
    onDropCandidate: (candidateId: number, applicationId: number, targetStepId: number, targetStepName: string) => void;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ step, candidates, onDropCandidate }) => {
    const [isDragOver, setIsDragOver] = useState(false);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);

        try {
            const rawData = e.dataTransfer.getData('application/json');
            if (rawData) {
                const { candidateId, applicationId, originStepName } = JSON.parse(rawData);
                
                // Only drop if target is different from original stage
                if (originStepName !== step.name) {
                    onDropCandidate(candidateId, applicationId, step.id, step.name);
                }
            }
        } catch (err) {
            console.error('Error parsing dropped candidate payload:', err);
        }
    };

    return (
        <div 
            className={`kanban-column-container ${isDragOver ? 'drag-over' : ''}`}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            <div className="kanban-column-header">
                <span className="column-title">{step.name}</span>
                <span className="column-badge">{candidates.length}</span>
            </div>
            <div className="kanban-column-cards">
                {candidates.map(candidate => (
                    <CandidateCard key={candidate.id} candidate={candidate} />
                ))}
                {candidates.length === 0 && (
                    <div className="column-empty-state">Arrastra aquí un candidato</div>
                )}
            </div>
        </div>
    );
};

export default KanbanColumn;
