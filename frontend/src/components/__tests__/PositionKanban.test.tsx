import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import '@testing-library/jest-dom';
import PositionKanban from '../PositionKanban';
import * as candidateService from '../../services/candidateService';

// Mock the candidate service
jest.mock('../../services/candidateService');

const mockFlowData = {
    interviewFlow: {
        positionName: "Senior Backend Engineer",
        interviewFlow: {
            id: 1,
            description: "Standard flow",
            interviewSteps: [
                { id: 10, interviewFlowId: 1, interviewTypeId: 1, name: "Llamada telefónica", orderIndex: 1 },
                { id: 11, interviewFlowId: 1, interviewTypeId: 2, name: "Entrevista técnica", orderIndex: 2 },
                { id: 12, interviewFlowId: 1, interviewTypeId: 3, name: "Entrevista manager", orderIndex: 3 }
            ]
        }
    }
};

const mockCandidatesData = [
    { id: 100, fullName: "John Doe", currentInterviewStep: "Llamada telefónica", averageScore: 3.0, applicationId: 500 },
    { id: 101, fullName: "Jane Smith", currentInterviewStep: "Entrevista técnica", averageScore: 5.0, applicationId: 501 }
];

describe('PositionKanban Component', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        
        // Default mocks resolution
        (candidateService.getPositionInterviewFlow as jest.Mock).mockResolvedValue(mockFlowData);
        (candidateService.getPositionCandidates as jest.Mock).mockResolvedValue(mockCandidatesData);
        (candidateService.updateCandidateStage as jest.Mock).mockResolvedValue({ message: "Success" });
    });

    const renderComponent = () => {
        return render(
            <MemoryRouter initialEntries={['/positions/1']}>
                <Routes>
                    <Route path="/positions/:id" element={<PositionKanban />} />
                </Routes>
            </MemoryRouter>
        );
    };

    test('renders columns based on API interview steps', async () => {
        renderComponent();

        // Should display loading state initially
        expect(screen.getByRole('status')).toBeInTheDocument();

        // Wait for dynamic flow data and render steps
        await waitFor(() => {
            expect(screen.queryByRole('status')).not.toBeInTheDocument();
        });

        expect(screen.getByText('Senior Backend Engineer Position')).toBeInTheDocument();
        expect(screen.getByText('Llamada telefónica')).toBeInTheDocument();
        expect(screen.getByText('Entrevista técnica')).toBeInTheDocument();
        expect(screen.getByText('Entrevista manager')).toBeInTheDocument();
    });

    test('places candidates in their respective columns', async () => {
        renderComponent();

        await waitFor(() => {
            expect(screen.queryByRole('status')).not.toBeInTheDocument();
        });

        // John Doe is in "Llamada telefónica"
        const screeningColumn = screen.getByText('Llamada telefónica').closest('.kanban-column-container');
        expect(screeningColumn).toHaveTextContent('John Doe');

        // Jane Smith is in "Entrevista técnica"
        const techColumn = screen.getByText('Entrevista técnica').closest('.kanban-column-container');
        expect(techColumn).toHaveTextContent('Jane Smith');
        
        // Entrevista manager should have the empty state placeholder
        const managerColumn = screen.getByText('Entrevista manager').closest('.kanban-column-container');
        expect(managerColumn).toHaveTextContent('Arrastra aquí un candidato');
    });

    test('renders correct amount of green 3D score spheres', async () => {
        renderComponent();

        await waitFor(() => {
            expect(screen.queryByRole('status')).not.toBeInTheDocument();
        });

        // Jane Smith has averageScore: 5.0 -> 5 spheres
        const janeCard = screen.getByText('Jane Smith').closest('.candidate-card');
        const spheres = janeCard?.querySelectorAll('.green-sphere');
        expect(spheres?.length).toBe(5);

        // John Doe has averageScore: 3.0 -> 3 spheres
        const johnCard = screen.getByText('John Doe').closest('.candidate-card');
        const johnSpheres = johnCard?.querySelectorAll('.green-sphere');
        expect(johnSpheres?.length).toBe(3);
    });

    test('simulates optimistic drag and drop and triggers PUT request', async () => {
        renderComponent();

        await waitFor(() => {
            expect(screen.queryByRole('status')).not.toBeInTheDocument();
        });

        const johnCard = screen.getByText('John Doe');
        
        // Find target drop zone column ("Entrevista técnica")
        const targetColumn = screen.getByText('Entrevista técnica').closest('.kanban-column-container');
        expect(targetColumn).toBeInTheDocument();

        // Mock DragEvent dataTransfer object
        let dragData: Record<string, string> = {};
        const dataTransferMock = {
            setData: (format: string, data: string) => {
                dragData[format] = data;
            },
            getData: (format: string) => {
                return dragData[format];
            },
            effectAllowed: 'move'
        };

        // Fire DragStart
        fireEvent.dragStart(johnCard, {
            dataTransfer: dataTransferMock
        });

        // Fire Drop on the target column
        fireEvent.drop(targetColumn!, {
            dataTransfer: dataTransferMock
        });

        // Assert optimistic update: John Doe immediately belongs visually to target column
        expect(targetColumn).toHaveTextContent('John Doe');

        // Assert PUT backend is called with exact specs: candidateId: 100, applicationId: 500, currentInterviewStep: 11
        await waitFor(() => {
            expect(candidateService.updateCandidateStage).toHaveBeenCalledWith(100, 500, 11);
        });

        // Should display success message toast
        await waitFor(() => {
            expect(screen.getByText('Fase de John Doe actualizada a Entrevista técnica')).toBeInTheDocument();
        });
    });

    test('performs rollback and shows error notification if API fails', async () => {
        // Mock updateCandidateStage to fail
        (candidateService.updateCandidateStage as jest.Mock).mockRejectedValueOnce(new Error("API network error"));

        renderComponent();

        await waitFor(() => {
            expect(screen.queryByRole('status')).not.toBeInTheDocument();
        });

        const johnCard = screen.getByText('John Doe');
        const originColumn = screen.getByText('Llamada telefónica').closest('.kanban-column-container');
        const targetColumn = screen.getByText('Entrevista técnica').closest('.kanban-column-container');

        let dragData: Record<string, string> = {};
        const dataTransferMock = {
            setData: (format: string, data: string) => {
                dragData[format] = data;
            },
            getData: (format: string) => {
                return dragData[format];
            },
            effectAllowed: 'move'
        };

        // Drag and Drop
        fireEvent.dragStart(johnCard, { dataTransfer: dataTransferMock });
        fireEvent.drop(targetColumn!, { dataTransfer: dataTransferMock });

        // Optimistically it lands on Entrevista técnica
        expect(targetColumn).toHaveTextContent('John Doe');

        // Wait for API call to fail, which triggers rollback
        await waitFor(() => {
            // Cards rollbacks back to original column "Llamada telefónica"
            expect(originColumn).toHaveTextContent('John Doe');
            expect(targetColumn).not.toHaveTextContent('John Doe');
        });

        // Error message notification is rendered in Toast
        expect(screen.getByText('Error al mover a John Doe. Revirtiendo cambios.')).toBeInTheDocument();
    });

    test('validates back link points to positions page', async () => {
        renderComponent();

        await waitFor(() => {
            expect(screen.queryByRole('status')).not.toBeInTheDocument();
        });

        const backLink = screen.getByTitle('Volver a Posiciones');
        expect(backLink).toBeInTheDocument();
        expect(backLink.getAttribute('href')).toBe('/positions');
    });
});
