import axios from 'axios';
import { Generation, GenerationRequest } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export const generateImage = async (request: GenerationRequest): Promise<Generation> => {
  const response = await api.post('/generate-image', request);
  return response.data.data;
};

export const generateVideo = async (request: GenerationRequest): Promise<Generation> => {
  const response = await api.post('/generate-video', request);
  return response.data.data;
};

export const getGenerations = async (): Promise<Generation[]> => {
  const response = await api.get('/generations');
  return response.data.data;
};

export const deleteGeneration = async (id: string): Promise<void> => {
  await api.delete(`/generations/${id}`);
};