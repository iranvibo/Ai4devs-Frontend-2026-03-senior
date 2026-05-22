import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Spinner, Alert } from 'react-bootstrap';
import { ArrowLeft } from 'react-bootstrap-icons';
import KanbanColumn, { InterviewStep } from './KanbanColumn';
import { Candidate } from './CandidateCard';
import { getPositionInterviewFlow, getPositionCandidates, updateCandidateStage } from '../services/candidateService';
import './PositionKanban.css';

interface ToastState {
    message: string;
    type: 'success' | 'danger';
}

const PositionKanban: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [positionName, setPositionName] = useState<string>('');
    const [steps, setSteps] = useState<InterviewStep[]>([]);
    const [candidates, setCandidates] = useState<Candidate[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [toast, setToast] = useState<ToastState | null>(null);

    // Auto-dismiss toast after 4 seconds
    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => {
                setToast(null);
            }, 4000);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    const fetchData = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        setError(null);
        try {
            const [flowResponse, candidatesResponse] = await Promise.all([
                getPositionInterviewFlow(id),
                getPositionCandidates(id)
            ]);

            // Backend returns: flowResponse = { interviewFlow: { positionName, interviewFlow: { interviewSteps: [...] } } }
            // Wait, let's verify exact backend service output:
            // return {
            //     positionName: positionWithInterviewFlow.title,
            //     interviewFlow: { ... interviewSteps: [...] }
            // }
            // So:
            // flowResponse.interviewFlow.positionName
            // flowResponse.interviewFlow.interviewFlow.interviewSteps
            
            const posName = flowResponse.interviewFlow?.positionName || 'Posición Vacante';
            const flowSteps = flowResponse.interviewFlow?.interviewFlow?.interviewSteps || [];
            
            // Sort steps by orderIndex
            const sortedSteps = [...flowSteps].sort((a, b) => a.orderIndex - b.orderIndex || a.id - b.id);

            setPositionName(posName);
            setSteps(sortedSteps);
            setCandidates(candidatesResponse);
        } catch (err: any) {
            console.error('Error fetching position data:', err);
            setError(err.message || 'Error al conectar con la API de reclutamiento.');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleDropCandidate = async (
        candidateId: number,
        applicationId: number,
        targetStepId: number,
        targetStepName: string
    ) => {
        // Find the candidate
        const candidate = candidates.find(c => c.id === candidateId);
        if (!candidate) return;

        const originalStepName = candidate.currentInterviewStep;

        // Perform Optimistic Update locally
        setCandidates(prevCandidates =>
            prevCandidates.map(c =>
                c.id === candidateId
                    ? { ...c, currentInterviewStep: targetStepName }
                    : c
            )
        );

        // Show optimistic loading toast
        setToast({
            message: `Moviendo a ${candidate.fullName} a ${targetStepName}...`,
            type: 'success'
        });

        try {
            // Call API PUT to save state
            await updateCandidateStage(candidateId, applicationId, targetStepId);
            
            // Show successful update toast
            setToast({
                message: `Fase de ${candidate.fullName} actualizada a ${targetStepName}`,
                type: 'success'
            });
        } catch (err: any) {
            console.error('API Put failed, rolling back:', err);
            
            // Rollback optimistic state change
            setCandidates(prevCandidates =>
                prevCandidates.map(c =>
                    c.id === candidateId
                        ? { ...c, currentInterviewStep: originalStepName }
                        : c
                )
            );

            // Show error/rollback toast
            setToast({
                message: `Error al mover a ${candidate.fullName}. Revirtiendo cambios.`,
                type: 'danger'
            });
        }
    };

    if (loading) {
        return (
            <Container className="d-flex justify-content-center align-items-center loading-container" style={{ minHeight: '80vh' }}>
                <Spinner animation="border" variant="primary" role="status" />
                <span className="ms-3 fs-5 text-muted">Cargando tablero...</span>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="mt-5">
                <div className="mb-4">
                    <Link to="/positions" className="btn btn-outline-secondary d-inline-flex align-items-center">
                        <ArrowLeft className="me-2" /> Volver a Posiciones
                    </Link>
                </div>
                <Alert variant="danger">
                    <Alert.Heading>Error de Conexión</Alert.Heading>
                    <p>{error}</p>
                    <hr />
                    <div className="d-flex justify-content-end">
                        <button onClick={fetchData} className="btn btn-outline-danger btn-sm">Reintentar</button>
                    </div>
                </Alert>
            </Container>
        );
    }

    return (
        <div className="kanban-page-wrapper">
            {/* Custom Premium Toast Notification */}
            {toast && (
                <div className={`premium-toast toast-${toast.type}`}>
                    <div className="toast-content">
                        <span className="toast-indicator" />
                        <span className="toast-message">{toast.message}</span>
                    </div>
                </div>
            )}

            <div className="kanban-header-section">
                <div className="back-button-container">
                    <Link to="/positions" className="kanban-back-link" title="Volver a Posiciones">
                        <ArrowLeft />
                    </Link>
                </div>
                <div className="kanban-title-container">
                    <h1 className="kanban-title">{positionName} Position</h1>
                    <p className="kanban-subtitle">Gestiona y arrastra los candidatos para actualizar su fase del proceso</p>
                </div>
            </div>

            <div className="kanban-board-scroll-area">
                <div className="kanban-board-grid">
                    {steps.map(step => {
                        const stepCandidates = candidates.filter(
                            c => c.currentInterviewStep === step.name
                        );
                        return (
                            <KanbanColumn
                                key={step.id}
                                step={step}
                                candidates={stepCandidates}
                                onDropCandidate={handleDropCandidate}
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default PositionKanban;
