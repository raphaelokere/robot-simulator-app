import { Robot, RobotReport, RobotHistory } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
}

export const robotApi = {
  getRobot: () => request<Robot | null>('/robot'),

  place: (x: number, y: number) =>
    request<Robot>('/robot/place', {
      method: 'POST',
      body: JSON.stringify({ x, y }),
    }),

  move: () => request<Robot>('/robot/move', { method: 'POST' }),

  left: () => request<Robot>('/robot/left', { method: 'POST' }),

  right: () => request<Robot>('/robot/right', { method: 'POST' }),

  report: () => request<RobotReport | null>('/robot/report'),

  getHistory: () => request<RobotHistory[]>('/robot/history'),
};
