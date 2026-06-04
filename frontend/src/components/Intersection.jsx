import React, { useEffect, useState } from 'react';

const Intersection = ({ trafficState }) => {
  const [vehicles, setVehicles] = useState([]);

  const vehicleAssets = {
    car: '🚗',
    bike: '🏍️',
    bus: '🚌',
    truck: '🚚',
    'auto-rickshaw': '🛺',
    ambulance: '🚑'
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const lanes = ['North', 'South', 'East', 'West'];
      const lane = lanes[Math.floor(Math.random() * 4)];
      const type = Object.keys(vehicleAssets)[Math.floor(Math.random() * 6)];
      
      const newVehicle = {
        id: Date.now() + Math.random(),
        lane,
        type,
        pos: 0,
        speed: type === 'bike' ? 5.0 : type === 'truck' ? 2.5 : 3.5
      };
      
      setVehicles(prev => [...prev, newVehicle]);
    }, 1500);

    return () => clearInterval(interval);
  }, []);

    useEffect(() => {
    let frameId;
    const animate = () => {
      setVehicles(prev => {
        return prev.map(v => {
          const signal = trafficState[v.lane]?.status;
          const stopLine = 125; // Distance to the intersection stop line
          
          let canMove = true;

          // 1. SIGNAL STOP LOGIC:
          if (signal === 'RED' && v.type !== 'ambulance') {
            if (v.pos + v.speed >= stopLine && v.pos <= stopLine) {
              canMove = false;
              return { ...v, pos: stopLine };
            }
          }

          // 2. COLLISION AVOIDANCE (Stop behind the vehicle in front):
          const vehicleInFront = prev.find(other => 
            other.lane === v.lane && 
            other.id !== v.id && 
            other.pos > v.pos && 
            (other.pos - v.pos) < 30
          );

          if (vehicleInFront) {
            const gap = vehicleInFront.pos - v.pos;
            if (gap < 30) {
              canMove = false;
              // Optionally clamp position to maintain gap
              if (v.pos + v.speed > vehicleInFront.pos - 30) {
                return { ...v, pos: vehicleInFront.pos - 30 };
              }
            }
          }

          if (canMove) {
            return { ...v, pos: v.pos + v.speed };
          }
          return v;
        }).filter(v => v.pos < 450);
      });
      frameId = requestAnimationFrame(animate);
    };
    
    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [trafficState]);

  const renderVehicles = () => {
    return vehicles.map(v => {
      let x, y, rotation;
      const p = v.pos;

      if (v.lane === 'North') { x = 185; y = p; rotation = 0; } 
      else if (v.lane === 'South') { x = 215; y = 400 - p; rotation = 180; } 
      else if (v.lane === 'East') { x = 400 - p; y = 215; rotation = 270; } 
      else { x = p; y = 185; rotation = 90; }

      return (
        <text 
          key={v.id} 
          x={x} y={y} 
          fontSize="28" 
          textAnchor="middle" 
          dominantBaseline="middle"
          transform={`rotate(${rotation}, ${x}, ${y})`}
        >
          {vehicleAssets[v.type]}
        </text>
      );
    });
  };

  return (
    <div className="relative w-full h-full flex justify-center items-center bg-slate-900 rounded-3xl overflow-hidden border-8 border-slate-700 shadow-2xl">
      <svg width="450" height="450" viewBox="0 0 400 400">
        <rect x="0" y="0" width="400" height="400" fill="#4ade80" />
        <rect x="140" y="0" width="120" height="400" fill="#334155" />
        <rect x="0" y="140" width="400" height="120" fill="#334155" />
        <line x1="200" y1="0" x2="200" y2="400" stroke="#fde047" strokeWidth="3" strokeDasharray="15,10" />
        <line x1="0" y1="200" x2="400" y2="200" stroke="#fde047" strokeWidth="3" strokeDasharray="15,10" />
        <g stroke="white" strokeWidth="5" strokeDasharray="10,5">
          <line x1="150" y1="130" x2="250" y2="130" />
          <line x1="150" y1="270" x2="250" y2="270" />
          <line x1="270" y1="150" x2="270" y2="250" />
          <line x1="130" y1="150" x2="130" y2="250" />
        </g>
        <rect x="20" y="20" width="80" height="80" fill="#fb923c" rx="8" />
        <rect x="300" y="300" width="70" height="70" fill="#ef4444" rx="8" />
        <rect x="300" y="20" width="70" height="70" fill="#60a5fa" rx="8" />
        <rect x="20" y="300" width="70" height="70" fill="#a855f7" rx="8" />
        <circle cx="120" cy="80" r="25" fill="#166534" />
        <circle cx="280" cy="80" r="25" fill="#166534" />
        <circle cx="120" cy="320" r="25" fill="#166534" />
        <circle cx="280" cy="320" r="25" fill="#166534" />
        {renderVehicles()}
        <TrafficLight lane="North" status={trafficState.North?.status} count={trafficState.North?.points || 0} x={130} y={130} />
        <TrafficLight lane="South" status={trafficState.South?.status} count={trafficState.South?.points || 0} x={260} y={260} />
        <TrafficLight lane="East" status={trafficState.East?.status} count={trafficState.East?.points || 0} x={260} y={130} />
        <TrafficLight lane="West" status={trafficState.West?.status} count={trafficState.West?.points || 0} x={130} y={260} />
      </svg>
    </div>
  );
};

const TrafficLight = ({ status, count, x, y }) => {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <text x="-15" y="-10" fontSize="16" fontWeight="bold" fill="white" textAnchor="end" stroke="black" strokeWidth="0.5">{count}</text>
      <rect x="0" y="0" width="16" height="38" rx="5" fill="#1e293b" stroke="#000" strokeWidth="1" />
      <circle cx="8" cy="8" r="5" fill={status === 'RED' ? '#ff4d4d' : '#330000'} />
      <circle cx="8" cy="19" r="5" fill={status === 'YELLOW' ? '#ffcc00' : '#332200'} />
      <circle cx="8" cy="30" r="5" fill={status === 'GREEN' ? '#4dff4d' : '#003300'} />
    </g>
  );
};

export default Intersection;
