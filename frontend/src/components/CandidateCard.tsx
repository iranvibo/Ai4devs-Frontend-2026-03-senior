import React from 'react';

export interface Candidate {
    id: number;
    fullName: string;
    averageScore: number;
    applicationId: number;
    currentInterviewStep: string;
}

interface CandidateCardProps {
    candidate: Candidate;
}

const CandidateCard: React.FC<CandidateCardProps> = ({ candidate }) => {
    const handleDragStart = (e: React.DragEvent) => {
        const payload = {
            candidateId: candidate.id,
            applicationId: candidate.applicationId,
            originStepName: candidate.currentInterviewStep
        };
        e.dataTransfer.setData('application/json', JSON.stringify(payload));
        e.dataTransfer.effectAllowed = 'move';
        
        // Add class to styling current element being dragged
        const element = e.currentTarget as HTMLElement;
        element.classList.add('dragging');
    };

    const handleDragEnd = (e: React.DragEvent) => {
        const element = e.currentTarget as HTMLElement;
        element.classList.remove('dragging');
    };

    const roundedScore = Math.max(0, Math.min(5, Math.round(candidate.averageScore || 0)));

    return (
        <div 
            className="candidate-card"
            draggable
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <div className="candidate-name">{candidate.fullName}</div>
            <div className="candidate-score-row" title={`Puntuación: ${candidate.averageScore.toFixed(1)}/5`}>
                {Array.from({ length: roundedScore }).map((_, i) => (
                    <span key={i} className="green-sphere" />
                ))}
                {roundedScore === 0 && (
                    <span className="no-score-text">Sin puntuación</span>
                )}
            </div>
        </div>
    );
};

export default CandidateCard;
