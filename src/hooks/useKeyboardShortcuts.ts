import { useEffect, useCallback } from 'react';
import { toast } from 'sonner';

interface ShortcutAction {
  key: string;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  description: string;
  action: () => void;
}

interface UseKeyboardShortcutsOptions {
  enabled?: boolean;
  showToast?: boolean;
}

export const useKeyboardShortcuts = (
  shortcuts: ShortcutAction[],
  options: UseKeyboardShortcutsOptions = {}
) => {
  const { enabled = true, showToast = false } = options;

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    // Don't trigger shortcuts when typing in input fields
    const target = event.target as HTMLElement;
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable
    ) {
      return;
    }

    for (const shortcut of shortcuts) {
      const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
      const ctrlMatch = shortcut.ctrlKey ? event.ctrlKey || event.metaKey : !event.ctrlKey && !event.metaKey;
      const shiftMatch = shortcut.shiftKey ? event.shiftKey : !event.shiftKey;
      const altMatch = shortcut.altKey ? event.altKey : !event.altKey;

      if (keyMatch && ctrlMatch && shiftMatch && altMatch) {
        event.preventDefault();
        shortcut.action();
        
        if (showToast) {
          toast.info(shortcut.description);
        }
        break;
      }
    }
  }, [enabled, shortcuts, showToast]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return { shortcuts };
};

// Predefined shortcuts configuration
export const createAppShortcuts = (actions: {
  togglePomodoro: () => void;
  toggleFlashcards: () => void;
  toggleQuiz: () => void;
  toggleVoice: () => void;
  toggleSettings: () => void;
  toggleDashboard: () => void;
  toggleGamification: () => void;
  toggleStudyPlanner: () => void;
  toggleNotebook: () => void;
  toggleProgress: () => void;
  focusChat: () => void;
  newFlashcard: () => void;
  startStudySession: () => void;
  toggleMute: () => void;
  showShortcuts: () => void;
}): ShortcutAction[] => [
  {
    key: 'p',
    ctrlKey: true,
    description: 'Toggle Pomodoro Timer',
    action: actions.togglePomodoro,
  },
  {
    key: 'f',
    ctrlKey: true,
    description: 'Toggle Flashcards',
    action: actions.toggleFlashcards,
  },
  {
    key: 'q',
    ctrlKey: true,
    description: 'Open Quiz Generator',
    action: actions.toggleQuiz,
  },
  {
    key: 'v',
    ctrlKey: true,
    description: 'Toggle Voice Input',
    action: actions.toggleVoice,
  },
  {
    key: ',',
    ctrlKey: true,
    description: 'Open Settings',
    action: actions.toggleSettings,
  },
  {
    key: 'd',
    ctrlKey: true,
    description: 'Open Daily Dashboard',
    action: actions.toggleDashboard,
  },
  {
    key: 'g',
    ctrlKey: true,
    description: 'Open Gamification',
    action: actions.toggleGamification,
  },
  {
    key: 'l',
    ctrlKey: true,
    description: 'Open Study Planner',
    action: actions.toggleStudyPlanner,
  },
  {
    key: 'n',
    ctrlKey: true,
    description: 'Open Notebook',
    action: actions.toggleNotebook,
  },
  {
    key: 'a',
    ctrlKey: true,
    description: 'Open Progress Analytics',
    action: actions.toggleProgress,
  },
  {
    key: '/',
    ctrlKey: true,
    description: 'Focus Chat Input',
    action: actions.focusChat,
  },
  {
    key: 'n',
    ctrlKey: true,
    shiftKey: true,
    description: 'New Flashcard',
    action: actions.newFlashcard,
  },
  {
    key: 's',
    ctrlKey: true,
    shiftKey: true,
    description: 'Start Study Session',
    action: actions.startStudySession,
  },
  {
    key: 'm',
    ctrlKey: true,
    description: 'Toggle Mute',
    action: actions.toggleMute,
  },
  {
    key: '?',
    shiftKey: true,
    description: 'Show Keyboard Shortcuts',
    action: actions.showShortcuts,
  },
];

// Keyboard shortcuts help component data
export const SHORTCUTS_HELP = [
  { category: 'General', shortcuts: [
    { keys: ['Ctrl', '/'], description: 'Focus chat input' },
    { keys: ['Ctrl', ','], description: 'Open settings' },
    { keys: ['Ctrl', 'M'], description: 'Toggle mute' },
    { keys: ['?'], description: 'Show shortcuts help' },
  ]},
  { category: 'Study Tools', shortcuts: [
    { keys: ['Ctrl', 'P'], description: 'Toggle Pomodoro Timer' },
    { keys: ['Ctrl', 'F'], description: 'Toggle Flashcards' },
    { keys: ['Ctrl', 'Q'], description: 'Open Quiz Generator' },
    { keys: ['Ctrl', 'N'], description: 'Open Notebook' },
    { keys: ['Ctrl', 'Shift', 'S'], description: 'Start Study Session' },
    { keys: ['Ctrl', 'Shift', 'N'], description: 'New Flashcard' },
  ]},
  { category: 'Panels', shortcuts: [
    { keys: ['Ctrl', 'D'], description: 'Daily Dashboard' },
    { keys: ['Ctrl', 'G'], description: 'Gamification' },
    { keys: ['Ctrl', 'L'], description: 'Study Planner' },
    { keys: ['Ctrl', 'A'], description: 'Progress Analytics' },
  ]},
  { category: 'Voice', shortcuts: [
    { keys: ['Ctrl', 'V'], description: 'Toggle Voice Input' },
  ]},
];
