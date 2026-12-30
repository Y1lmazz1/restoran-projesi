'use client';

import { useEffect, useState, useCallback } from 'react';
import styles from './HelpTour.module.css';

export interface TourStep {
  target: string; // data-tour="<target>"
  title: string;
  description: string;
  actionLabel?: string;
}

interface HelpTourProps {
  title: string;
  intro: string;
  steps: TourStep[];
  storageKey?: string;
}

export default function HelpTour({ title, intro, steps, storageKey }: HelpTourProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);

  const clearHighlight = useCallback(() => {
    document.querySelectorAll('.tour-highlight').forEach((el) => {
      el.classList.remove('tour-highlight');
    });
  }, []);

  const focusStep = useCallback(
    (index: number) => {
      clearHighlight();
      const step = steps[index];
      if (!step) return;
      const el = document.querySelector(`[data-tour="${step.target}"]`);
      if (el) {
        el.classList.add('tour-highlight');
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    },
    [clearHighlight, steps]
  );

  useEffect(() => {
    if (activeStepIndex !== null) {
      focusStep(activeStepIndex);
    } else {
      clearHighlight();
    }
    return () => clearHighlight();
  }, [activeStepIndex, focusStep, clearHighlight]);

  const startTour = () => {
    setPopoverOpen(false);
    if (steps.length > 0) {
      setActiveStepIndex(0);
    }
  };

  const closeTour = () => {
    setActiveStepIndex(null);
    clearHighlight();
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, 'seen');
      } catch {
        // ignore storage errors
      }
    }
  };

  const nextStep = () => {
    if (activeStepIndex === null) return;
    if (activeStepIndex + 1 < steps.length) {
      setActiveStepIndex(activeStepIndex + 1);
    } else {
      closeTour();
    }
  };

  const prevStep = () => {
    if (activeStepIndex === null || activeStepIndex === 0) return;
    setActiveStepIndex(activeStepIndex - 1);
  };

  const currentStep = activeStepIndex !== null ? steps[activeStepIndex] : null;

  return (
    <span className={styles.wrapper}>
      <button
        type="button"
        onClick={() => setPopoverOpen((prev) => !prev)}
        className={styles.helpBtn}
        aria-label={`${title} kullanım yardımı`}
        title="Nasıl kullanılır?"
      >
        ?
      </button>

      {popoverOpen && (
        <div className={styles.popover} role="dialog" aria-label={title}>
          <div className={styles.popoverHeader}>
            <strong className={styles.popoverTitle}>{title}</strong>
            <button
              type="button"
              onClick={() => setPopoverOpen(false)}
              className={styles.closeMini}
              aria-label="Kapat"
            >
              ×
            </button>
          </div>
          <p className={styles.popoverText}>{intro}</p>
          <div className={styles.popoverActions}>
            <button type="button" onClick={startTour} className={styles.startBtn}>
              Adım Adım Dene ({steps.length} adım)
            </button>
          </div>
        </div>
      )}

      {currentStep && activeStepIndex !== null && (
        <div className={styles.tourBar} role="dialog" aria-live="polite">
          <div className={styles.tourMeta}>
            <span className={styles.stepBadge}>
              Adım {activeStepIndex + 1} / {steps.length}
            </span>
            <strong className={styles.stepTitle}>{currentStep.title}</strong>
          </div>
          <p className={styles.stepDesc}>{currentStep.description}</p>
          <div className={styles.tourActions}>
            {activeStepIndex > 0 && (
              <button type="button" onClick={prevStep} className={styles.secondaryBtn}>
                Geri
              </button>
            )}
            <button type="button" onClick={nextStep} className={styles.primaryBtn}>
              {activeStepIndex + 1 < steps.length ? 'Sonraki' : 'Tamamla'}
            </button>
            <button type="button" onClick={closeTour} className={styles.ghostBtn}>
              Kapat
            </button>
          </div>
        </div>
      )}
    </span>
  );
}
