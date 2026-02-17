import { useState, useEffect, useCallback } from 'react';
import { Robot, RobotReport } from '../types';
import { robotApi } from '../services/api';

export function useRobot() {
  const [robot, setRobot] = useState<Robot | null>(null);
  const [report, setReport] = useState<RobotReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRobot = useCallback(async () => {
    try {
      const data = await robotApi.getRobot();
      setRobot(data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch robot state');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRobot();
  }, [fetchRobot]);

  const place = useCallback(async (x: number, y: number) => {
    try {
      const data = await robotApi.place(x, y);
      setRobot(data);
      setReport(null);
      setError(null);
    } catch (err) {
      setError('Failed to place robot');
    }
  }, []);

  const move = useCallback(async () => {
    if (!robot) return;
    try {
      const data = await robotApi.move();
      setRobot(data);
      setError(null);
    } catch (err) {
      setError('Failed to move robot');
    }
  }, [robot]);

  const left = useCallback(async () => {
    if (!robot) return;
    try {
      const data = await robotApi.left();
      setRobot(data);
      setError(null);
    } catch (err) {
      setError('Failed to rotate left');
    }
  }, [robot]);

  const right = useCallback(async () => {
    if (!robot) return;
    try {
      const data = await robotApi.right();
      setRobot(data);
      setError(null);
    } catch (err) {
      setError('Failed to rotate right');
    }
  }, [robot]);

  const getReport = useCallback(async () => {
    if (!robot) return;
    try {
      const data = await robotApi.report();
      setReport(data);
      setError(null);
    } catch (err) {
      setError('Failed to get report');
    }
  }, [robot]);

  const clearReport = useCallback(() => {
    setReport(null);
  }, []);

  // Keyboard event handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!robot) return;

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          move();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          left();
          break;
        case 'ArrowRight':
          e.preventDefault();
          right();
          break;
        case 'ArrowDown':
          e.preventDefault();
          getReport();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [robot, move, left, right, getReport]);

  return {
    robot,
    report,
    loading,
    error,
    place,
    move,
    left,
    right,
    getReport,
    clearReport,
  };
}
