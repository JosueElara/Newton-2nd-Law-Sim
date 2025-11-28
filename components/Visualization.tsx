import React, { useEffect, useRef, useState } from 'react';
import { SimulationState } from '../types';
import { ShoppingCart } from 'lucide-react';

interface VisualizationProps {
  simulationState: SimulationState;
  acceleration: number;
  netForce: number;
}

export const Visualization: React.FC<VisualizationProps> = ({ simulationState, acceleration, netForce }) => {
  const [velocity, setVelocity] = useState(0);
  const [groundOffset, setGroundOffset] = useState(0); // Track ground movement distance
  const requestRef = useRef<number>();
  const previousTimeRef = useRef<number>();

  // Physics simulation loop for visual position
  const animate = (time: number) => {
    if (previousTimeRef.current !== undefined) {
      const deltaTime = (time - previousTimeRef.current) / 1000; // Seconds
      
      // Update velocity based on current acceleration (v = v0 + at)
      // Visual scaling factor
      const visualAcceleration = acceleration * 10; 
      
      let newVelocity = velocity + visualAcceleration * deltaTime;
      
      // Apply a simple damping if no net force to simulate rolling friction stopping it eventually
      if (netForce === 0 && Math.abs(newVelocity) > 0.1) {
          newVelocity *= 0.95;
      } else if (netForce === 0 && Math.abs(newVelocity) <= 0.1) {
          newVelocity = 0;
      }

      setVelocity(newVelocity);

      // Update ground offset (simulate movement)
      // We move the ground in the opposite direction of velocity
      // Factor 40 makes the visual speed feel right relative to the wheel spin
      setGroundOffset(prev => prev + (newVelocity * 40 * deltaTime));
    }
    previousTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current!);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acceleration, netForce, velocity]);

  // Calculate arrow lengths (clamped for visual sanity)
  const appliedArrowLength = Math.min(simulationState.force / 4, 200);
  const frictionArrowLength = Math.min(simulationState.friction / 4, 100);
  const netArrowLength = Math.min(Math.abs(netForce) / 4, 200);

  return (
    <div className="w-full h-80 bg-slate-100 dark:bg-slate-700/50 rounded-2xl border border-slate-300 dark:border-slate-600 relative overflow-hidden flex items-center shadow-inner transition-colors duration-300">
      {/* Background Grid/Road - Moving Pattern */}
      <div 
        className="absolute bottom-0 w-full h-24 bg-slate-300 dark:bg-slate-600 border-t-4 border-slate-400 dark:border-slate-500"
        style={{
            backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 49px, #64748b 50px)',
            backgroundSize: '50px 100%',
            // Move background to the LEFT when velocity is positive (Cart moving RIGHT)
            backgroundPositionX: `-${groundOffset}px`,
            transition: 'none' // Disable CSS transition for smooth frame-by-frame update
        }}
      />
      
      {/* Speed Lines Effect (Optional, visible at high speeds) */}
      {Math.abs(velocity) > 20 && (
         <div 
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
                backgroundImage: 'linear-gradient(90deg, #cbd5e1 50%, transparent 50%)',
                backgroundSize: '200px 100%',
                backgroundPositionX: `-${groundOffset * 1.5}px`, // Move faster than ground for depth
            }}
         />
      )}

      {/* Cart Container - Fixed Centered Position */}
      <div 
        className="absolute bottom-24 left-1/2 -translate-x-1/2"
      >
        {/* Vector Arrows Container */}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-0 h-0 flex items-end justify-center">
            
            {/* Applied Force Vector (Green, Right) */}
            {simulationState.force > 0 && (
                <div 
                    className="absolute left-6 bottom-8 h-8 flex items-center"
                    style={{ width: `${appliedArrowLength}px`, transition: 'width 0.2s' }}
                >
                    <div className="h-2 bg-green-500 w-full rounded-l relative shadow-sm">
                        <span className="absolute -top-6 left-0 text-xs font-bold text-green-700 dark:text-green-300 whitespace-nowrap bg-green-50 dark:bg-green-900/30 px-1 rounded border border-green-200 dark:border-green-800">
                             F_app: {simulationState.force}N
                        </span>
                        <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-0 h-0 border-t-8 border-t-transparent border-l-[12px] border-l-green-500 border-b-8 border-b-transparent"></div>
                    </div>
                </div>
            )}

             {/* Friction Force Vector (Red, Left) */}
             {simulationState.friction > 0 && (
                <div 
                    className="absolute right-6 bottom-2 h-8 flex items-center justify-end"
                    style={{ width: `${frictionArrowLength}px`, transition: 'width 0.2s' }}
                >
                    <div className="h-2 bg-red-500 w-full rounded-r relative shadow-sm">
                         <span className="absolute -bottom-6 right-0 text-xs font-bold text-red-700 dark:text-red-300 whitespace-nowrap bg-red-50 dark:bg-red-900/30 px-1 rounded border border-red-200 dark:border-red-800">
                             F_fric: {simulationState.friction}N
                        </span>
                        <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-0 h-0 border-t-8 border-t-transparent border-r-[12px] border-r-red-500 border-b-8 border-b-transparent"></div>
                    </div>
                </div>
            )}

            {/* Net Acceleration Vector (Blue, Top) */}
            {netForce > 0 && (
                 <div 
                 className="absolute left-6 bottom-20 h-8 flex items-center opacity-80"
                 style={{ width: `${netArrowLength}px`, transition: 'width 0.2s' }}
             >
                 <div className="h-1 bg-blue-600 dark:bg-blue-400 w-full rounded-l relative dashed border-b border-blue-600 dark:border-blue-400">
                     <span className="absolute -top-6 left-0 text-xs font-bold text-blue-700 dark:text-blue-300 whitespace-nowrap bg-blue-50 dark:bg-blue-900/30 px-1 rounded border border-blue-200 dark:border-blue-800">
                          F_neta: {netForce}N
                     </span>
                     <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-0 h-0 border-t-6 border-t-transparent border-l-[8px] border-l-blue-600 dark:border-l-blue-400 border-b-6 border-b-transparent"></div>
                 </div>
             </div>
            )}
        </div>

        {/* The Object (Cart) */}
        <div className="relative z-10 transform transition-transform duration-100" style={{ transform: `scale(${1 + simulationState.mass / 200})` }}>
            <ShoppingCart 
                size={80} 
                className="text-slate-800 dark:text-slate-200 drop-shadow-lg transition-colors" 
                strokeWidth={1.5}
                fill={ "currentColor" } 
                fillOpacity={0.1}
            />
             {/* Mass Label */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 text-xs font-bold px-2 py-0.5 rounded shadow">
                {simulationState.mass}kg
            </div>
            
            {/* Wheels Animation (CSS spin based on velocity) */}
            {/* Front Wheel */}
            <div className={`absolute bottom-1 left-2 w-4 h-4 border-2 border-slate-600 dark:border-slate-400 bg-slate-400 dark:bg-slate-600 rounded-full border-t-transparent ${velocity > 0.1 ? 'animate-spin' : ''}`} style={{ animationDuration: `${Math.max(0.1, 2/Math.max(velocity, 1))}s` }}></div>
            
            {/* Back Wheel */}
            <div className={`absolute bottom-1 right-4 w-4 h-4 border-2 border-slate-600 dark:border-slate-400 bg-slate-400 dark:bg-slate-600 rounded-full border-t-transparent ${velocity > 0.1 ? 'animate-spin' : ''}`} style={{ animationDuration: `${Math.max(0.1, 2/Math.max(velocity, 1))}s` }}></div>
        </div>
      </div>
    </div>
  );
};