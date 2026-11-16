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
