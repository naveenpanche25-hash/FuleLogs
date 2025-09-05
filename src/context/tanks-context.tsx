
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Tanks, initialTankData } from '@/lib/data';

interface TanksContextType {
  tanks: Tanks;
  setTanks: (tanks: Tanks) => void;
  loading: boolean;
}

const TanksContext = createContext<TanksContextType | undefined>(undefined);

export const TanksProvider = ({ children }: { children: ReactNode }) => {
  const [tanks, setTanksState] = useState<Tanks>(initialTankData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedTanks = localStorage.getItem('fuellog_tanks');
      if (storedTanks) {
        setTanksState(JSON.parse(storedTanks));
      }
    } catch (error) {
      console.error("Failed to parse tanks from localStorage", error);
      localStorage.removeItem('fuellog_tanks');
    }
    setLoading(false);
  }, []);

  const setTanks = (newTanks: Tanks) => {
    setTanksState(newTanks);
    localStorage.setItem('fuellog_tanks', JSON.stringify(newTanks));
  };

  const value = { tanks, setTanks, loading };

  if (loading) {
    return null; // Or a loading spinner for the whole app
  }

  return <TanksContext.Provider value={value}>{children}</TanksContext.Provider>;
};

export const useTanks = () => {
  const context = useContext(TanksContext);
  if (context === undefined) {
    throw new Error('useTanks must be used within a TanksProvider');
  }
  return context;
};
