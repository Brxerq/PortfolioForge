'use client';
import { useSyncExternalStore } from 'react';

const noopSubscribe = () => () => {};

/** Whether the visitor is on a Mac, for the key hint (⌘K or Ctrl K). False on the server and during hydration. */
export const useIsMac = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false
  );

/** False on the server and during hydration, true after: for a control that does nothing without JS. */
export const useMounted = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
