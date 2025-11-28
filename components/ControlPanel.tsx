import React from 'react';
import { SimulationState } from '../types';

interface ControlPanelProps {
  values: SimulationState;
  onChange: (key: keyof SimulationState, value: number) => void;
  isDarkMode: boolean;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ values, onChange, isDarkMode }) => {
  
  // Helper to create the linear gradient style based on value percentage
  const getGradientStyle = (value: number, min: number, max: number) => {
    const percentage = ((value - min) / (max - min)) * 100;
    // Blue -> Violet -> Pink
    const gradient = 'linear-gradient(90deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%)';
    const trackColor = isDarkMode ? '#334155' : '#e2e8f0';
    
    return {
      background: `linear-gradient(to right, #3b82f6, #8b5cf6, #ec4899) 0% / ${percentage}% 100% no-repeat, ${trackColor}`
    };
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 space-y-6 transition-colors duration-300">
      <h2 className="text-xl font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-700 pb-2 mb-4">
        Controles de Física
      </h2>
      
      {/* Mass Slider */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label htmlFor="mass" className="text-sm font-semibold text-slate-600 dark:text-slate-300">Masa (kg)</label>
          <span className="text-blue-600 dark:text-blue-400 font-mono font-bold">{values.mass} kg</span>
        </div>
        <div className="relative h-6 flex items-center">
            <input
            id="mass"
            type="range"
            min="5"
            max="50"
            step="1"
            value={values.mass}
            onChange={(e) => onChange('mass', Number(e.target.value))}
            style={getGradientStyle(values.mass, 5, 50)}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer"
            />
        </div>
        <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500 font-medium">
          <span>5kg</span>
          <span>50kg</span>
        </div>
      </div>

      {/* Force Slider */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label htmlFor="force" className="text-sm font-semibold text-slate-600 dark:text-slate-300">Fuerza Aplicada (N)</label>
          <span className="text-green-600 dark:text-green-400 font-mono font-bold">{values.force} N</span>
        </div>
        <div className="relative h-6 flex items-center">
            <input
            id="force"
            type="range"
            min="0"
            max="1000"
            step="10"
            value={values.force}
            onChange={(e) => onChange('force', Number(e.target.value))}
            style={getGradientStyle(values.force, 0, 1000)}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer"
            />
        </div>
        <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500 font-medium">
          <span>0N</span>
          <span>1000N</span>
        </div>
      </div>

      {/* Friction Slider */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label htmlFor="friction" className="text-sm font-semibold text-slate-600 dark:text-slate-300">Fricción (N)</label>
          <span className="text-red-600 dark:text-red-400 font-mono font-bold">{values.friction} N</span>
        </div>
        <div className="relative h-6 flex items-center">
            <input
            id="friction"
            type="range"
            min="0"
            max="200"
            step="5"
            value={values.friction}
            onChange={(e) => onChange('friction', Number(e.target.value))}
            style={getGradientStyle(values.friction, 0, 200)}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer"
            />
        </div>
        <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500 font-medium">
          <span>0N</span>
          <span>200N</span>
        </div>
      </div>
    </div>
  );
};