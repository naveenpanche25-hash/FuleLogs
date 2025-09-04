
"use client"

import React from 'react';

type Tank = {
  diameter: number; // in mm
  length: number;   // in mm
  capacity: number; // in Litres
};

type DipChartProps = {
  tank: Tank;
  currentLitres: number;
  fuelColor?: string;
};

// Function to calculate liquid height in a horizontal cylindrical tank
// This uses an iterative approach (binary search) to find the height for a given volume.
const calculateLiquidHeight = (volumeLitres: number, tank: Tank): number => {
    const volumeCubicMm = volumeLitres * 1000000; // 1 Litre = 1,000,000 mm^3
    const R = tank.diameter / 2;
    const L = tank.length;

    if (volumeCubicMm <= 0) return 0;
    const totalVolumeCubicMm = (Math.PI * R * R * L);
    if (volumeCubicMm >= totalVolumeCubicMm) return tank.diameter;

    let low = 0;
    let high = tank.diameter;
    let h = tank.diameter / 2;
    let maxIterations = 100;
    let iter = 0;

    while(iter < maxIterations) {
        // Calculate volume for current height h
        const area = R * R * Math.acos((R - h) / R) - (R - h) * Math.sqrt(2 * R * h - h * h);
        const calculatedVolume = area * L;

        const difference = calculatedVolume - volumeCubicMm;

        if (Math.abs(difference) < 1e-6) { // Close enough
            break;
        }

        if (difference < 0) { // calculatedVolume is less than target, so height must be greater
            low = h;
        } else { // calculatedVolume is more than target, so height must be smaller
            high = h;
        }
        h = (low + high) / 2;
        iter++;
    }

    return h;
};


export const DipChart: React.FC<DipChartProps> = ({ tank, currentLitres, fuelColor = "hsl(var(--chart-1))" }) => {
  const liquidHeight = calculateLiquidHeight(currentLitres, tank);
  const R = tank.diameter / 2;
  const percentageFull = (currentLitres / tank.capacity) * 100;
  const dipstickHeightMm = Math.round(liquidHeight);

  // SVG dimensions
  const svgWidth = 300;
  const svgHeight = 300;
  const tankRadiusSvg = 100;
  const centerX = svgWidth / 2;
  const centerY = svgHeight / 2;

  // Calculate the y-position for the top of the fuel level in the SVG
  const fuelLevelY = centerY + tankRadiusSvg - (liquidHeight / tank.diameter) * (2 * tankRadiusSvg);
  const clipPathId = `clip-path-${tank.diameter}`;

  return (
    <div className="flex flex-col items-center">
      <svg width={svgWidth} height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
        <defs>
          <clipPath id={clipPathId}>
            <rect x={centerX - tankRadiusSvg} y={fuelLevelY} width={2 * tankRadiusSvg} height={(liquidHeight / tank.diameter) * (2 * tankRadiusSvg)} />
          </clipPath>
        </defs>

        {/* Tank outline */}
        <circle
          cx={centerX}
          cy={centerY}
          r={tankRadiusSvg}
          stroke="hsl(var(--muted-foreground))"
          strokeWidth="2"
          fill="hsl(var(--muted))"
        />

        {/* Fuel fill */}
        <circle
          cx={centerX}
          cy={centerY}
          r={tankRadiusSvg}
          fill={fuelColor}
          clipPath={`url(#${clipPathId})`}
        />

        {/* Center line */}
        <line x1={centerX - tankRadiusSvg} y1={centerY} x2={centerX + tankRadiusSvg} y2={centerY} stroke="hsl(var(--muted-foreground))" strokeDasharray="4" strokeWidth="1" />
        
        {/* Dipstick */}
        <line x1={centerX} y1={centerY - tankRadiusSvg} x2={centerX} y2={centerY + tankRadiusSvg} stroke="hsl(var(--foreground))" strokeWidth="2" />
        {/* Dipstick fuel mark */}
        <line x1={centerX - 5} y1={fuelLevelY} x2={centerX + 5} y2={fuelLevelY} stroke="hsl(var(--destructive))" strokeWidth="3" />

      </svg>
      <div className="text-center mt-4 space-y-1">
        <p className="font-bold text-2xl">{currentLitres.toLocaleString('en-IN')} L</p>
        <p className="text-sm text-muted-foreground">({percentageFull.toFixed(1)}% Full)</p>
        <p className="text-sm text-muted-foreground">Dip Level: <span className="font-medium text-foreground">{dipstickHeightMm} mm</span></p>
      </div>
    </div>
  );
};
