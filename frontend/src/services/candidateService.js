import axios from 'axios';

export const uploadCV = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await axios.post('http://localhost:3010/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data; // Devuelve la ruta del archivo y el tipo
    } catch (error) {
        throw new Error('Error al subir el archivo:', error.response?.data || error.message);
    }
};

export const sendCandidateData = async (candidateData) => {
    try {
        const response = await axios.post('http://localhost:3010/candidates', candidateData);
        return response.data;
    } catch (error) {
        throw new Error('Error al enviar datos del candidato:', error.response?.data || error.message);
    }
};

export const getPositionInterviewFlow = async (id) => {
    try {
        const response = await axios.get(`http://localhost:3010/position/${id}/interviewflow`);
        return response.data;
    } catch (error) {
        throw new Error('Error al obtener el flujo de entrevistas: ' + (error.response?.data?.message || error.message));
    }
};

export const getPositionCandidates = async (id) => {
    try {
        const response = await axios.get(`http://localhost:3010/position/${id}/candidates`);
        return response.data;
    } catch (error) {
        throw new Error('Error al obtener los candidatos: ' + (error.response?.data?.message || error.message));
    }
};

export const updateCandidateStage = async (candidateId, applicationId, stepId) => {
    try {
        const response = await axios.put(`http://localhost:3010/candidates/${candidateId}`, {
            applicationId: parseInt(applicationId),
            currentInterviewStep: parseInt(stepId)
        });
        return response.data;
    } catch (error) {
        throw new Error('Error al actualizar la etapa: ' + (error.response?.data?.message || error.message));
    }
};