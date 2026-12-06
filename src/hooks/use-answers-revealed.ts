import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

const KEY_PREFIX = 'answers-revealed:';

/**
 * Whether the student already revealed this exam's answer sheet, remembered per exam on the
 * device (docs/exam-answers-plan.md §3 #2). `examKey` is the exam's path, e.g. `grade/section/subject/exam`.
 * If storage fails, a reveal still lasts until the screen closes.
 */
export function useAnswersRevealed(examKey: string) {
  const [state, setState] = useState<{ key: string; revealed: boolean } | null>(null);

  useEffect(() => {
    let active = true;
    const done = (revealed: boolean) =>
      active &&
      // Never undo a reveal that happened while the read was still running.
      setState((current) => (current?.key === examKey && current.revealed ? current : { key: examKey, revealed }));
    AsyncStorage.getItem(KEY_PREFIX + examKey)
      .then((value) => done(value === '1'))
      .catch(() => done(false));
    return () => {
      active = false;
    };
  }, [examKey]);

  const current = state?.key === examKey ? state : null;

  const reveal = () => {
    setState({ key: examKey, revealed: true });
    AsyncStorage.setItem(KEY_PREFIX + examKey, '1').catch(() => {});
  };

  return { revealed: current?.revealed ?? false, loading: !current, reveal };
}
