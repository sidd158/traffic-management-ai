import React, { useEffect, useState } from 'react';
import io from 'socket.io-client';
import Intersection from './components/Intersection';
import Dashboard from './components/Dashboard';

const socket = io('http://localhost:5000');

function App() {
  const [trafficState, setTrafficState] = useState({
    North: { points: 0, counts: {}, status: 'RED', timer: 0, has_ambulance: false },
    South: { points: 0, counts: {}, status: 'RED', timer: 0, has_ambulance: false },
    East: { points: 0, counts: {}, status: 'RED', timer: 0, has_ambulance: false },
    West: { points: 0, counts: {}, status: 'RED', timer: 0, has_ambulance: false },
  });

  useEffect(() => {
    socket.on('traffic_update', (newState) => {
      setTrafficState(newState);
    });

    return () => socket.off('traffic_update');
  }, []);

  return (
    <div className="min-h-screen p-8 flex flex-col gap-8">
      <header className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            SMART CITY AI TRAFFIC CONTROL
          </h1>
          <p className="text-slate-400">Autonomous Vehicle Density Management System</p>
        </div>
        <div className="glass px-6 py-3 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-slate-300">System Online</span>
          </div>
          <div className="h-6 w-px bg-slate-700"></div>
          <span className="text-sm text-slate-400">Node: AI-SENS-04</span>
        </div>
      </header>

      <main className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 h-[600px]">
          <Intersection trafficState={trafficState} />
        </div>
        <div className="xl:col-span-1 glass p-6 flex flex-col gap-6">
          <h2 className="text-2xl font-bold text-indigo-400 flex items-center gap-2">
            <div className="w-2 h-8 bg-indigo-500 rounded-full"></div>
            Live Analytics
          </h2>
          <div className="flex-1 overflow-y-auto">
             <div className="space-y-4">
                <div className="p-4 bg-black/30 rounded-xl border border-slate-700">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-2">Algorithm Status</p>
                  <p className="text-sm text-slate-300">Dynamic Priority Scaling: <span className="text-green-400">Active</span></p>
                  <p className="text-sm text-slate-300">Emergency Override: <span className="text-green-400">Ready</span></p>
                </div>
                <div className="p-4 bg-black/30 rounded-xl border border-slate-700">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-2">Point System</p>
                  <ul className="text-xs text-slate-400 space-y-1">
                    <li>Bike: 2pts | Car: 3pts</li>
                    <li>Auto: 3pts | Bus: 4pts</li>
                    <li>Truck: 5pts | Ambulance: Priority Max</li>
                  </ul>
                </div>
             </div>
          </div>
        </div>
      </main>

      <Dashboard trafficState={trafficState} />
    </div>
  );
}

export default App;
