
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Rates = {
  petrol: number;
  diesel: number;
};

interface RatesContextType {
  rates: Rates;
  setRates: (rates: Rates) => void;
  loading: boolean;
}

const defaultRates: Rates = {
    petrol: 103.50,
    diesel: 95.50
}

const RatesContext = createContext<RatesContextType | undefined>(undefined);

export const RatesProvider = ({ children }: { children: ReactNode }) => {
  const [rates, setRatesState] = useState<Rates>(defaultRates);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedRates = localStorage.getItem('fuellog_rates');
      if (storedRates) {
        setRatesState(JSON.parse(storedRates));
      }
    } catch (error) {
      console.error("Failed to parse rates from localStorage", error);
      localStorage.removeItem('fuellog_rates');
    }
    setLoading(false);
  }, []);

  const setRates = (newRates: Rates) => {
    setRatesState(newRates);
    localStorage.setItem('fuellog_rates', JSON.stringify(newRates));
  };

  const value = { rates, setRates, loading };

  if (loading) {
    return null; 
  }

  return <RatesContext.Provider value={value}>{children}</RatesContext.Provider>;
};

export const useRates = () => {
  const context = useContext(RatesContext);
  if (context === undefined) {
    throw new Error('useRates must be used within a RatesProvider');
  }
  return context;
};
