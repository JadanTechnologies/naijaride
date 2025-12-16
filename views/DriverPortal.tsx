import React, { useState, useEffect } from 'react';
import { Driver, DriverStatus, GlobalSettings } from '../types';
import { CURRENCY, VEHICLE_ICONS } from '../constants';
import { MapPin, Navigation, DollarSign, Power, History } from 'lucide-react';

interface DriverPortalProps {
  driver: Driver;
  settings: GlobalSettings;
  addToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  onLogout: () => void;
}

export const DriverPortal: React.FC<DriverPortalProps> = ({ driver: initialDriver, settings, addToast, onLogout }) => {
  const [driver, setDriver] = useState(initialDriver);
  const [incomingRequest, setIncomingRequest] = useState<any>(null);
  const [activeTrip, setActiveTrip] = useState<'PICKUP' | 'TRIP' | null>(null);

  // Status Check Block
  if (driver.status !== DriverStatus.ACTIVE) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100 p-4">
        <div className="bg-white p-8 rounded-xl shadow-xl max-w-md text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-red-600 mb-2">Account Not Active</h2>
          <p className="text-gray-600 mb-6">Your account status is currently <b>{driver.status}</b>. Please contact support or wait for admin approval.</p>
          <button onClick={onLogout} className="text-gray-500 hover:text-black underline">Logout</button>
        </div>
      </div>
    );
  }

  const toggleOnline = () => {
    setDriver(prev => ({ ...prev, isOnline: !prev.isOnline }));
    if (driver.isOnline) {
      setIncomingRequest(null); // Clear request if going offline
    }
  };

  // Simulate Incoming Request
  useEffect(() => {
    if (driver.isOnline && !incomingRequest && !activeTrip) {
      const timer = setTimeout(() => {
        setIncomingRequest({
          id: 'req_' + Date.now(),
          pickup: 'Ikeja City Mall',
          dropoff: 'Maryland Mall',
          fare: 1200 * settings.surgeMultiplier,
          rating: 4.5
        });
        // Play notification sound logic here
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [driver.isOnline, incomingRequest, activeTrip, settings.surgeMultiplier]);

  const acceptRide = () => {
    setIncomingRequest(null);
    setActiveTrip('PICKUP');
    addToast("Ride Accepted! Navigate to pickup.", "success");
  };

  const advanceTrip = () => {
    if (activeTrip === 'PICKUP') {
      setActiveTrip('TRIP');
      addToast("Passenger Picked Up. Start Trip.", "info");
    } else {
      setActiveTrip(null);
      addToast("Trip Completed! Wallet credited.", "success");
      setDriver(prev => ({
        ...prev,
        earnings: prev.earnings + (incomingRequest?.fare || 1000) * (1 - settings.commissionRate),
        totalRides: prev.totalRides + 1
      }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-20">
      {/* Header */}
      <header className="bg-white shadow p-4 sticky top-0 z-30">
        <div className="flex justify-between items-center max-w-lg mx-auto">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-100 p-2 rounded-full text-2xl">
              {VEHICLE_ICONS[driver.vehicleType]}
            </div>
            <div>
              <h1 className="font-bold text-gray-800">{driver.name}</h1>
              <p className="text-xs text-gray-500">{driver.vehicleType} • {driver.rating}⭐</p>
            </div>
          </div>
          <button onClick={onLogout} className="text-sm text-gray-500">Logout</button>
        </div>
      </header>

      <main className="max-w-lg mx-auto p-4 space-y-6">
        
        {/* Earnings Card */}
        <div className="bg-emerald-800 text-white rounded-2xl p-6 shadow-lg relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-emerald-200 text-sm mb-1">Today's Earnings</p>
            <h2 className="text-4xl font-bold mb-4">{CURRENCY}{driver.earnings.toLocaleString()}</h2>
            <div className="flex gap-2">
              <button className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm backdrop-blur-sm transition">Withdraw</button>
              <button className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm backdrop-blur-sm transition">History</button>
            </div>
          </div>
          <div className="absolute -right-4 -bottom-4 text-emerald-700 opacity-50">
            <DollarSign size={120} />
          </div>
        </div>

        {/* Online Toggle */}
        <div className="bg-white rounded-xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-800">Status</h3>
            <p className={`text-sm ${driver.isOnline ? 'text-emerald-600' : 'text-gray-500'}`}>
              {driver.isOnline ? 'You are Online' : 'You are Offline'}
            </p>
          </div>
          <button 
            onClick={toggleOnline}
            className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${driver.isOnline ? 'bg-emerald-500' : 'bg-gray-300'}`}
          >
            <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-300 ${driver.isOnline ? 'translate-x-6' : ''}`} />
          </button>
        </div>

        {/* Incoming Request Overlay */}
        {incomingRequest && (
          <div className="animate-bounce-in bg-white border-2 border-emerald-500 rounded-2xl p-6 shadow-2xl relative">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
              New Request
            </div>
            <div className="flex justify-between items-start mb-4 mt-2">
              <div>
                <h3 className="font-bold text-xl">{CURRENCY}{incomingRequest.fare.toLocaleString()}</h3>
                <p className="text-xs text-gray-500">Est. Earnings</p>
              </div>
              <div className="text-right">
                <span className="font-bold">4.2 km</span>
                <p className="text-xs text-gray-500">Total Dist.</p>
              </div>
            </div>
            
            <div className="space-y-4 mb-6">
              <div className="flex gap-3 items-center">
                <MapPin size={18} className="text-emerald-600" />
                <div>
                  <p className="text-xs text-gray-400">PICKUP</p>
                  <p className="font-semibold text-gray-800">{incomingRequest.pickup}</p>
                </div>
              </div>
              <div className="border-l-2 border-dashed border-gray-200 ml-2.5 h-4"></div>
              <div className="flex gap-3 items-center">
                <Navigation size={18} className="text-black" />
                <div>
                  <p className="text-xs text-gray-400">DROPOFF</p>
                  <p className="font-semibold text-gray-800">{incomingRequest.dropoff}</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setIncomingRequest(null)}
                className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-200"
              >
                Decline
              </button>
              <button 
                onClick={acceptRide}
                className="flex-[2] bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200"
              >
                Accept Ride
              </button>
            </div>
          </div>
        )}

        {/* Active Trip UI */}
        {activeTrip && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6">
            <h3 className="font-bold text-emerald-800 text-lg mb-4 flex items-center gap-2">
              <Navigation className="animate-pulse" />
              {activeTrip === 'PICKUP' ? 'Navigating to Pickup...' : 'Heading to Dropoff...'}
            </h3>
            
            <div className="h-40 bg-gray-200 rounded-lg mb-4 flex items-center justify-center text-gray-400">
              [Map Simulation View]
            </div>

            <button 
              onClick={advanceTrip}
              className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-800"
            >
              {activeTrip === 'PICKUP' ? 'Slide to Start Trip' : 'Slide to Complete'}
            </button>
          </div>
        )}

      </main>
    </div>
  );
};
