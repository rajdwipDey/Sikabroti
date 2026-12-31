import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { applyTheme, ThemeMode } from '../theme';

const STORAGE_KEY = 'sikabroti-theme';

type Ctx = { mode: ThemeMode; setMode: (mode: ThemeMode) => void };
const ThemeContext = createContext<Ctx>({ mode: 'light', setMode: () => {} });

/**
 * Light (default) or dark, remembered on the device. Waits for the saved choice before drawing
 * anything, so the app doesn't flash light before turning dark (the splash screen covers the wait).
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => (saved === 'dark' ? 'dark' : 'light'))
      .catch(() => 'light' as const)
      .then((m) => {
        applyTheme(m);
        setModeState(m);
      });
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    applyTheme(next);
    setModeState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const value = useMemo(() => ({ mode: mode ?? 'light', setMode }), [mode, setMode]);
  if (!mode) return null;
  return (
    <ThemeContext.Provider value={value}>
      {children}
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
