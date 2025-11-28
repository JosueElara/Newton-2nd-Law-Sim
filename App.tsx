import React, { useState, useMemo, useCallback } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { Visualization } from './components/Visualization';
import { SimulationState } from './types';
import { explainPhysics } from './services/geminiService';
import { Bot, Activity, Info, Moon, Sun, Palette } from 'lucide-react';

const App: React.FC = () => {
  const [simulationState, setSimulationState] = useState<SimulationState>({
    mass: 10,
    force: 0,
    friction: 0,
  });

  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isRgbMode, setIsRgbMode] = useState(false);

  // Physics Logic Calculation
  const result = useMemo(() => {
    // Net Force calculation
    // If Applied Force < Friction, object doesn't move (assuming starting from rest, simplifying static/kinetic model)
    // We treat 'friction' here as max resistive force available.
    
    let netForce = simulationState.force - simulationState.friction;
    
    // For this simulator, we assume simple dynamics: 
    // If netForce is negative (friction > applied), and velocity is 0 (implied start), acceleration is 0.
    // We clamp negative net force to 0 for simplicity unless we were modeling deceleration of an already moving object.
    // Given the prompts "slider controls", we treat this as instantaneous forces on the body.
    if (netForce < 0) netForce = 0;

    const acceleration = netForce / simulationState.mass;

    return {
      netForce: parseFloat(netForce.toFixed(2)),
      acceleration: parseFloat(acceleration.toFixed(2)),
    };
  }, [simulationState]);

  const handleControlChange = useCallback((key: keyof SimulationState, value: number) => {
    setSimulationState(prev => ({
      ...prev,
      [key]: value,
    }));
    // Clear old AI explanation when physics change to encourage asking again
    if (aiExplanation) setAiExplanation(null);
  }, [aiExplanation]);

  const handleAskAI = async () => {
    setLoadingAi(true);
    setAiExplanation(null);
    const text = await explainPhysics(
      simulationState.mass,
      simulationState.force,
      simulationState.friction,
      result.acceleration
    );
    setAiExplanation(text);
    setLoadingAi(false);
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const toggleRgb = () => {
    setIsRgbMode(!isRgbMode);
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className={`min-h-screen transition-colors duration-300 p-4 md:p-8 font-sans text-slate-900 dark:text-slate-100 ${isRgbMode ? 'rgb-active' : 'bg-slate-50 dark:bg-darkbase'}`}>
        <div className="max-w-5xl mx-auto space-y-8">
            
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2 drop-shadow-sm">
                        <Activity className="text-blue-600 dark:text-blue-400" size={32} />
                        Simulador Newton
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">
                        Visualización interactiva de F = m·a
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <button 
                        onClick={toggleRgb}
                        className={`p-2 rounded-full border shadow-sm hover:shadow-md transition-all ${isRgbMode ? 'bg-gradient-to-r from-red-500 via-green-500 to-blue-500 text-white border-transparent animate-pulse' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'}`}
                        aria-label="Toggle RGB Mode"
                        title="Modo RGB"
                    >
                        <Palette size={20} />
                    </button>
                    <button 
                        onClick={toggleTheme}
                        className="p-2 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-yellow-400 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all"
                        aria-label="Toggle Dark Mode"
                    >
                        {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                    <div className="bg-white/80 dark:bg-slate-800/80 px-4 py-2 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 backdrop-blur-sm">
                        <Info size={16} />
                        <span className="hidden sm:inline">Ajusta los controles para ver el vector</span>
                        <span className="sm:hidden">Ajusta controles</span>
                    </div>
                </div>
            </header>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left Column: Controls & AI */}
                <div className="space-y-6 lg:col-span-1">
                    <ControlPanel 
                        values={simulationState} 
                        onChange={handleControlChange}
                        isDarkMode={isDarkMode}
                    />

                    {/* AI Helper Section */}
                    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/40 dark:to-purple-900/40 p-6 rounded-2xl border border-indigo-100 dark:border-indigo-800 shadow-sm backdrop-blur-sm">
                        <div className="flex items-center gap-2 mb-3">
                            <Bot className="text-indigo-600 dark:text-indigo-400" size={24} />
                            <h3 className="font-bold text-indigo-900 dark:text-indigo-200">Asistente IA</h3>
                        </div>
                        <p className="text-indigo-700 dark:text-indigo-300 text-sm mb-4">
                            ¿Tienes dudas sobre por qué ocurre este movimiento? Pregunta a Gemini.
                        </p>
                        
                        {!aiExplanation && !loadingAi && (
                            <button 
                                onClick={handleAskAI}
                                className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white rounded-lg font-medium transition-colors shadow-sm flex justify-center items-center gap-2"
                            >
                                Explicar Física
                            </button>
                        )}

                        {loadingAi && (
                            <div className="flex items-center justify-center space-x-2 text-indigo-600 dark:text-indigo-400 py-2">
                                <div className="w-2 h-2 bg-indigo-600 dark:bg-indigo-400 rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-indigo-600 dark:bg-indigo-400 rounded-full animate-bounce delay-75"></div>
                                <div className="w-2 h-2 bg-indigo-600 dark:bg-indigo-400 rounded-full animate-bounce delay-150"></div>
                            </div>
                        )}

                        {aiExplanation && (
                            <div className="bg-white/80 dark:bg-slate-800/80 p-3 rounded-lg text-sm text-indigo-900 dark:text-indigo-100 leading-relaxed border border-indigo-100 dark:border-indigo-700 animate-in fade-in slide-in-from-bottom-2">
                                {aiExplanation}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Visualization & Results */}
                <div className="space-y-6 lg:col-span-2">
                    
                    {/* Real-time Data Cards - Glassmorphism & Gradients */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        
                        {/* Net Force - Blue Gradient */}
                        <div className="bg-white/60 dark:bg-slate-800/40 backdrop-blur-lg p-5 rounded-2xl shadow-lg border border-white/40 dark:border-slate-700/50 transition-all hover:scale-105 duration-300">
                            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Fuerza Neta</p>
                            <p className="text-3xl font-black">
                                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-cyan-400 dark:from-blue-400 dark:to-cyan-300">
                                    {result.netForce}
                                </span>
                                <span className="text-base font-medium text-slate-400 ml-1.5">N</span>
                            </p>
                        </div>

                        {/* Acceleration - Green Gradient */}
                        <div className="bg-white/60 dark:bg-slate-800/40 backdrop-blur-lg p-5 rounded-2xl shadow-lg border border-white/40 dark:border-slate-700/50 transition-all hover:scale-105 duration-300">
                            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Aceleración</p>
                            <p className="text-3xl font-black">
                                <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-lime-500 dark:from-emerald-400 dark:to-lime-300">
                                    {result.acceleration}
                                </span>
                                <span className="text-base font-medium text-slate-400 ml-1.5">m/s²</span>
                            </p>
                        </div>

                        {/* Mass - Orange Gradient */}
                        <div className="bg-white/60 dark:bg-slate-800/40 backdrop-blur-lg p-5 rounded-2xl shadow-lg border border-white/40 dark:border-slate-700/50 hidden md:block transition-all hover:scale-105 duration-300">
                            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Masa</p>
                            <p className="text-3xl font-black">
                                <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-600 to-amber-500 dark:from-orange-400 dark:to-amber-300">
                                    {simulationState.mass}
                                </span>
                                <span className="text-base font-medium text-slate-400 ml-1.5">kg</span>
                            </p>
                        </div>
                    </div>

                    {/* The Canvas */}
                    <Visualization 
                        simulationState={simulationState} 
                        acceleration={result.acceleration}
                        netForce={result.netForce}
                    />

                    {/* Formula Display */}
                    <div className="bg-slate-900/90 dark:bg-slate-800/90 text-slate-300 p-6 rounded-2xl font-mono text-sm md:text-base shadow-lg overflow-x-auto border border-transparent dark:border-slate-700 backdrop-blur-sm">
                    <p className="mb-2 text-slate-500">// Cálculo en tiempo real</p>
                    <div className="space-y-1">
                        <p>F_neta = F_aplicada - F_fricción</p>
                        <p>
                            <span className="text-white">{result.netForce}N</span> = 
                            <span className="text-green-400"> {simulationState.force}N</span> - 
                            <span className="text-red-400"> {simulationState.friction}N</span>
                        </p>
                        <div className="h-px bg-slate-700 my-2"></div>
                        <p>a = F_neta / masa</p>
                        <p>
                            <span className="text-blue-400">{result.acceleration} m/s²</span> = 
                            <span className="text-white"> {result.netForce}N</span> / 
                            <span className="text-yellow-400"> {simulationState.mass}kg</span>
                        </p>
                    </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default App;