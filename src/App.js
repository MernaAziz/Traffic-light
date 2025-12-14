import React, { useState, useEffect } from 'react';
import { Play, Square, SkipForward, UserRound } from 'lucide-react';

const TrafficLightFSM = () => {
  const [state, setState] = useState('IDLE');
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [pedestrianWaiting, setPedestrianWaiting] = useState(false);
  const [pedestrianCrossing, setPedestrianCrossing] = useState(false);

  const DURATIONS = {
    GREEN: 20,
    YELLOW: 5,
    RED: 15,
    PENDING: 10,
    PED_GREEN: 15
  };

  // AUTO STATE MACHINE
  useEffect(() => {
    if (!isRunning || state === 'IDLE') return;

    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          // Internal transition logic (fixes ESLint warning)
          switch (state) {
            case 'GREEN':
              if (pedestrianWaiting) {
                setState('PENDING');
                setTimer(DURATIONS.PENDING);
              } else {
                setState('YELLOW');
                setTimer(DURATIONS.YELLOW);
              }
              break;

            case 'PENDING':
              setState('YELLOW');
              setTimer(DURATIONS.YELLOW);
              break;

            case 'YELLOW':
              setState('RED');
              setTimer(DURATIONS.RED);

              if (pedestrianWaiting) {
                setPedestrianCrossing(true);
                setPedestrianWaiting(false);
              }
              break;

            case 'RED':
              setState('GREEN');
              setTimer(DURATIONS.GREEN);
              setPedestrianCrossing(false);
              break;

            default:
              break;
          }

          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, state, pedestrianWaiting]);

  // MANUAL NEXT BUTTON
  const manualNext = () => {
    switch (state) {
      case 'GREEN':
        if (pedestrianWaiting) {
          setState('PENDING');
          setTimer(DURATIONS.PENDING);
        } else {
          setState('YELLOW');
          setTimer(DURATIONS.YELLOW);
        }
        break;

      case 'PENDING':
        setState('YELLOW');
        setTimer(DURATIONS.YELLOW);
        break;

      case 'YELLOW':
        setState('RED');
        setTimer(DURATIONS.RED);

        if (pedestrianWaiting) {
          setPedestrianCrossing(true);
          setPedestrianWaiting(false);
        }
        break;

      case 'RED':
        setState('GREEN');
        setTimer(DURATIONS.GREEN);
        setPedestrianCrossing(false);
        break;

      default:
        break;
    }
  };

  const handleStart = () => {
    if (state === 'IDLE') {
      setState('GREEN');
      setTimer(DURATIONS.GREEN);
    }
    setIsRunning(true);
  };

  const handleStop = () => {
    setIsRunning(false);
    setState('IDLE');
    setTimer(0);
    setPedestrianWaiting(false);
    setPedestrianCrossing(false);
  };

  const handleNext = () => {
    if (isRunning && state !== 'IDLE') manualNext();
  };

  const handlePedestrianButton = () => {
    if (isRunning && !pedestrianWaiting && !pedestrianCrossing && state !== 'IDLE') {
      setPedestrianWaiting(true);
    }
  };

  const getLightColor = (light) => {
    if (state === 'IDLE') return 'bg-gray-300';

    switch (light) {
      case 'red':
        return state === 'RED'
          ? 'bg-red-500 shadow-lg shadow-red-500/50'
          : 'bg-gray-700';

      case 'yellow':
        return state === 'YELLOW' || state === 'PENDING'
          ? 'bg-yellow-400 shadow-lg shadow-yellow-400/50'
          : 'bg-gray-700';

      case 'green':
        return state === 'GREEN'
          ? 'bg-green-500 shadow-lg shadow-green-500/50'
          : 'bg-gray-700';

      default:
        return 'bg-gray-700';
    }
  };

  const getPedLightColor = () => {
    if (pedestrianCrossing) return 'bg-green-500 shadow-lg shadow-green-500/50';
    if (pedestrianWaiting) return 'bg-yellow-400 shadow-lg shadow-yellow-400/50';
    return 'bg-red-500 shadow-lg shadow-red-500/50';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-5xl mx-auto">

        <h1 className="text-4xl font-bold text-white mb-8 text-center">
          Traffic Light FSM (with Pedestrian)
        </h1>

        {/* CONTROL PANEL */}
        <div className="bg-slate-800 rounded-xl p-6 mb-8 border border-slate-700">
          <div className="flex flex-wrap gap-4 justify-center mb-6">
            <button
              onClick={handleStart}
              disabled={isRunning}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-all shadow-lg"
            >
              <Play size={20} /> Start
            </button>

            <button
              onClick={handleStop}
              disabled={!isRunning}
              className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-all shadow-lg"
            >
              <Square size={20} /> Stop
            </button>

            <button
              onClick={handleNext}
              disabled={!isRunning}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-all shadow-lg"
            >
              <SkipForward size={20} /> Next
            </button>

            <button
              onClick={handlePedestrianButton}
              disabled={!isRunning || pedestrianWaiting || pedestrianCrossing || state === 'IDLE'}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all shadow-lg ${pedestrianWaiting
                ? 'bg-yellow-500 text-black animate-pulse'
                : 'bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white'
                }`}
            >
              <UserRound size={20} /> Pedestrian
            </button>
          </div>

          {/* STATUS DISPLAY */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="bg-slate-700 rounded-lg p-4">
              <div className="text-gray-400 text-sm mb-1">STATE:</div>
              <div className="text-2xl font-bold text-white">{state}</div>
            </div>

            <div className="bg-slate-700 rounded-lg p-4">
              <div className="text-gray-400 text-sm mb-1">Timer:</div>
              <div className="text-2xl font-bold text-white">{timer}s</div>
            </div>

            <div className="bg-slate-700 rounded-lg p-4">
              <div className="text-gray-400 text-sm mb-1">Pedestrian Waiting:</div>
              <div className={`text-2xl font-bold ${pedestrianWaiting ? 'text-yellow-400' : 'text-gray-500'
                }`}>
                {pedestrianWaiting ? 'YES' : 'NO'}
              </div>
            </div>
          </div>
        </div>

        {/* LIGHTS UI */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* VEHICLE LIGHT */}
          <div className="flex flex-col items-center">
            <h2 className="text-xl font-semibold text-white mb-4">Vehicle Traffic Light</h2>
            <div className="bg-gray-900 rounded-3xl p-6 shadow-2xl border-4 border-gray-700">
              <div className="flex flex-col gap-6">
                <div className={`w-32 h-32 rounded-full ${getLightColor('red')} transition-all duration-300`}></div>
                <div className={`w-32 h-32 rounded-full ${getLightColor('yellow')} transition-all duration-300`}></div>
                <div className={`w-32 h-32 rounded-full ${getLightColor('green')} transition-all duration-300`}></div>
              </div>
            </div>
          </div>

          {/* PEDESTRIAN LIGHT */}
          <div className="flex flex-col items-center">
            <h2 className="text-xl font-semibold text-white mb-4">Pedestrian Light</h2>
            <div className="bg-gray-900 rounded-3xl p-6 shadow-2xl border-4 border-gray-700 flex flex-col items-center gap-4">
              <div className={`w-32 h-32 rounded-full ${getPedLightColor()} transition-all duration-300 flex items-center justify-center`}>
                <UserRound size={64} className="text-white" />
              </div>
              <div className="text-lg font-semibold text-white">
                {pedestrianCrossing ? 'WALK' : pedestrianWaiting ? 'WAITING' : 'STOP'}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TrafficLightFSM;
