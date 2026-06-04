import React from 'react';
import { Activity, Car, AlertTriangle, Clock } from 'lucide-react';

const Dashboard = ({ trafficState }) => {
  const lanes = Object.keys(trafficState);
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      {lanes.map(lane => {
        const data = trafficState[lane];
        const density = data.points > 40 ? 'High' : data.points > 20 ? 'Medium' : 'Low';
        const densityColor = density === 'High' ? 'text-red-400' : density === 'Medium' ? 'text-yellow-400' : 'text-green-400';
        
        return (
          <div key={lane} className="glass p-6 flex flex-col gap-4 transition-all hover:scale-105 duration-300">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-300">{lane} Lane</h3>
              <div className={`px-2 py-1 rounded text-xs font-bold ${data.status === 'GREEN' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                {data.status}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-500/20 rounded-full">
                <Activity className="text-indigo-400" size={24} />
              </div>
              <div>
                <p className="text-slate-400 text-sm">Traffic Points</p>
                <p className="text-3xl font-black">{data.points}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex items-center gap-2 text-slate-300">
                <Car size={16} /> {Object.entries(data.counts).map(([v, c]) => `${v}: ${c}`).join(', ') || 'None'}
              </div>
              <div className={`flex items-center gap-2 font-semibold ${densityColor}`}>
                <AlertTriangle size={16} /> {density}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between p-3 bg-black/20 rounded-lg">
              <div className="flex items-center gap-2 text-slate-400">
                <Clock size={16} /> Timer
              </div>
              <span className="text-2xl font-mono font-bold text-indigo-400">
                {data.timer}s
              </span>
            </div>

            {data.has_ambulance && (
              <div className="animate-pulse bg-red-600 text-white text-center py-1 rounded-md font-bold text-xs uppercase">
                🚨 Emergency Vehicle Detected
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Dashboard;
