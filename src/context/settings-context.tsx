
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Settings = {
  pumpName: string;
  company: string;
  logo: string;
};

interface SettingsContextType {
  settings: Settings;
  setSettings: (settings: Settings) => void;
  loading: boolean;
}

const defaultSettings: Settings = {
    pumpName: 'FuelLog',
    company: 'Your Company',
    logo: ''
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettingsState] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem('fuellog_settings');
      if (storedSettings) {
        setSettingsState(JSON.parse(storedSettings));
      }
    } catch (error) {
      console.error("Failed to parse settings from localStorage", error);
      localStorage.removeItem('fuellog_settings');
    }
    setLoading(false);
  }, []);

  const setSettings = (newSettings: Settings) => {
    setSettingsState(newSettings);
    localStorage.setItem('fuellog_settings', JSON.stringify(newSettings));
  };

  const value = { settings, setSettings, loading };

  if (loading) {
    return null; // Or a loading spinner for the whole app
  }

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
