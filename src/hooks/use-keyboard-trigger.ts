'use client';

import { useEffect } from 'react';

/**
 * Keyboard trigger hook for capture actions
 * Provides spacebar (or custom key) trigger for accessibility
 *
 * @param key - The key to listen for (e.g., ' ' for spacebar, 'Enter')
 * @param callback - Function to call when key is pressed
 * @param enabled - Whether the listener is active (default: true)
 */
export function useKeyboardTrigger(
  key: string,
  callback: () => void,
  enabled: boolean = true
): void {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if user is typing in an input or textarea
      const target = event.target as HTMLElement;
      const tagName = target.tagName.toLowerCase();

      if (tagName === 'input' || tagName === 'textarea' || target.isContentEditable) {
        return;
      }

      if (event.key === key) {
        // Prevent default behavior (e.g., page scroll on spacebar)
        event.preventDefault();
        callback();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [key, callback, enabled]);
}
