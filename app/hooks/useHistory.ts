import { useState, useCallback, useEffect, useMemo } from 'react';
import { storage } from '../services/storage';
import type { CravingHistoryEntry, HistoryStatus, CravingVibe } from '../types';

interface UseHistoryResult {
  history: CravingHistoryEntry[];
  isLoading: boolean;
  error: string | null;
  updateStatus: (id: string, status: HistoryStatus) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
  filterByVibe: (vibe: CravingVibe | 'all') => void;
  currentFilter: CravingVibe | 'all';
}

export const useHistory = (): UseHistoryResult => {
  const [history, setHistory] = useState<CravingHistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentFilter, setCurrentFilter] = useState<CravingVibe | 'all'>('all');

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await storage.getHistory();
      setHistory(data);
    } catch (e) {
      console.error('Error loading history:', e);
      setError('Failed to load history');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateStatus = useCallback(async (id: string, status: HistoryStatus) => {
    try {
      await storage.updateHistoryEntry(id, { status });
      setHistory(prev => 
        prev.map(entry => 
          entry.id === id ? { ...entry, status } : entry
        )
      );
    } catch (e) {
      console.error('Error updating history status:', e);
      setError('Failed to update status');
    }
  }, []);

  const deleteEntry = useCallback(async (id: string) => {
    try {
      await storage.deleteHistoryEntry(id);
      setHistory(prev => prev.filter(entry => entry.id !== id));
    } catch (e) {
      console.error('Error deleting history entry:', e);
      setError('Failed to delete entry');
    }
  }, []);

  const filterByVibe = useCallback((vibe: CravingVibe | 'all') => {
    setCurrentFilter(vibe);
  }, []);

  const filteredHistory = useMemo(() => {
    if (currentFilter === 'all') {
      return history;
    }
    return history.filter(entry => entry.vibe === currentFilter);
  }, [history, currentFilter]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return {
    history: filteredHistory,
    isLoading,
    error,
    updateStatus,
    deleteEntry,
    refresh: loadHistory,
    filterByVibe,
    currentFilter,
  };
};
