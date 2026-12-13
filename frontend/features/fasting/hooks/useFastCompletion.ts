import { useState, useCallback } from 'react';
import { useToast } from '@/hooks/useToast';
import { formatFastLength } from '../lib/format';
import { saveFastToDevice } from '../lib/savedFasts';
import type { CompletedFastData } from '../types';

/**
 * @file useFastCompletion.ts
 * @description The "Fast complete" dialog's state: open it with a finished
 * fast, add notes, then save it on the device or discard it, with a toast
 * either way.
 */

export function useFastCompletion() {
  const [showModal, setShowModal] = useState(false);
  const [completedFast, setCompletedFast] = useState<CompletedFastData | null>(null);
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { toast } = useToast();

  const openModal = useCallback((fastData: CompletedFastData) => {
    setCompletedFast(fastData);
    setNotes('');
    setShowModal(true);
  }, []);

  const closeModal = useCallback(() => {
    setShowModal(false);
    setCompletedFast(null);
    setNotes('');
    setIsLoading(false);
  }, []);

  const saveFast = useCallback(async () => {
    if (!completedFast) return;

    setIsLoading(true);

    try {
      await saveFastToDevice({ ...completedFast, notes });

      toast({
        title: 'Fast Saved!',
        description: `Your ${formatFastLength(completedFast.actualDurationSeconds)} fast has been logged.`,
      });

      closeModal();
    } catch (error) {
      console.error('Failed to save fast:', error);

      toast({
        title: 'Save Failed',
        description: 'Could not save your fast. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [completedFast, notes, toast, closeModal]);

  const discardFast = useCallback(() => {
    toast({
      title: 'Fast Discarded',
      description: 'Your fast was not saved.',
    });
    closeModal();
  }, [toast, closeModal]);

  return {
    // State
    showModal,
    completedFast,
    notes,
    isLoading,

    // Actions
    openModal,
    closeModal,
    saveFast,
    discardFast,
    setNotes, // Simplified - no wrapper needed
  };
}
