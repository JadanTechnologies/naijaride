import React, { useState, useEffect, useRef } from 'react';
import { User, VehicleType, RideStatus, GlobalSettings } from '../types';
import { CURRENCY, VEHICLE_ICONS, LAGOS_COORDS, MOCK_RIDE_HISTORY } from '../constants';
import { estimateTripDetails } from '../services/geminiService';
import { MapPin, Navigation, Clock, CreditCard, History, ArrowLeft, Calendar } from 'lucide-react';

interface PassengerPortalProps {
  user: User;
  settings: GlobalSettings;
  addToast: (msg: string, type: 'success'|'error'|'info') => void;
  onLogout: () => void;
}

export const PassengerPortal: React.FC<PassengerPortalProps> = ({ user, settings, addToast, onLogout }) => {
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [estimating, setEstimating] = useState(false);
  const [tripData, setTripData] = useState<any>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType | null>(null);
  const [rideStatus, setRideStatus] = useState<RideStatus | null>(null);
  const [progress, setProgress] = useState(0);
  const [viewMode, setViewMode] = useState<'BOOKING' | 'HISTORY'>('BOOKING');

  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const driverMarkerRef = useRef<any>(null);
  const routeLineRef = useRef<any>(null);

  // Initialize Map
  useEffect(() => {
    const L = (window as any).L;
    if (L && mapRef.current && !mapInstance.current) {
      mapInstance.current = L.map(mapRef.current).setView(LAGOS_COORDS, 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstance.current);
      
      // Add default user marker
      L.marker(LAGOS_COORDS).addTo(mapInstance.current)
        .bindPopup("Your Location").openPopup();
    }
    
    return () => {
      // Clean up map on unmount
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Driver Movement & Route Line Simulation
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapInstance.current) return;

    let animFrameId: number;

    const animate = (start: [number, number], end: [number, number], duration: number) => {
      const startTime = performance.now();
      
      const loop = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Interpolate coordinates
        const lat = start[0] + (end[0] - start[0]) * progress;
        const lng = start[1] + (end[1] - start[1]) * progress;

        if (driverMarkerRef.current) {
          driverMarkerRef.current.setLatLng([lat, lng]);
        }

        if (progress < 1) {
          animFrameId = requestAnimationFrame(loop);
        }
      };
      
      animFrameId = requestAnimationFrame(loop);
    };

    if (rideStatus === RideStatus.ARRIVING) {
      // Driver starts slightly offset from user (North East approx 1km away)
      const driverStart: [number, number] = [LAGOS_COORDS[0] + 0.008, LAGOS_COORDS[1] + 0.008];
      
      // Create Driver Marker if not exists
      if (!driverMarkerRef.current) {
        const icon = L.divIcon({
          className: 'bg-transparent',
          html: `<div style="font-size: 32px; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.4)); transform: scaleX(-1);">${VEHICLE_ICONS[selectedVehicle || VehicleType.KEKE]}</div>`,
          iconSize: [40, 40],
          iconAnchor: [20, 20]
        });
        
        driverMarkerRef.current = L.marker(driverStart, { icon })
          .addTo(mapInstance.current)
          .bindPopup(`<b>Driver Arriving</b><br/>Toyota Camry • LND-420-AB`)
          .openPopup();
        
        // Fit bounds to show driver and user
        const bounds = L.latLngBounds([LAGOS_COORDS, driverStart]);
        mapInstance.current.fitBounds(bounds, { padding: [100, 100], maxZoom: 15 });
      }

      // Animate from Start -> Pickup (User)
      // Duration matches the "Arriving" timeout (3000ms)
      animate(driverStart, LAGOS_COORDS, 3000);

    } else if (rideStatus === RideStatus.IN_PROGRESS) {
      // Simulate trip to a mock dropoff location (South West)
      const mockDropoff: [number, number] = [LAGOS_COORDS[0] - 0.015, LAGOS_COORDS[1] - 0.005];
      
      // Draw route line if it doesn't exist
      if (!routeLineRef.current) {
        const latlngs = [LAGOS_COORDS, mockDropoff];
        routeLineRef.current = L.polyline(latlngs, {
          color: '#059669', // emerald-600
          weight: 3,
          opacity: 0.7,
          dashArray: '10, 10'
        }).addTo(mapInstance.current);
      }
      
      if (driverMarkerRef.current) {
        // Update popup for trip status
        driverMarkerRef.current.setPopupContent(`<b>On Trip</b><br/>Heading to Destination`);
        
        // Animate from Pickup -> Dropoff
        animate(LAGOS_COORDS, mockDropoff, 10000);
        
        // Zoom out slightly to show the journey path
        const bounds = L.latLngBounds([LAGOS_COORDS, mockDropoff]);
        mapInstance.current.fitBounds(bounds, { padding: [80, 80] });
      }

    } else if (rideStatus === RideStatus.COMPLETED || rideStatus === null) {
      // Cleanup
      if (driverMarkerRef.current) {
        driverMarkerRef.current.remove();
        driverMarkerRef.current = null;
      }
      if (routeLineRef.current) {
        routeLineRef.current.remove();
        routeLineRef.current = null;
      }
      if (rideStatus === null && mapInstance.current) {
         // Reset view to user location
         mapInstance.current.setView(LAGOS_COORDS, 13);
      }
    }

    return () => {
      if (animFrameId) cancelAnimationFrame(animFrameId);
    };
  }, [rideStatus, selectedVehicle]);

  const handleEstimate = async () => {
    if (!pickup || !dropoff) {
      addToast("Please enter pickup and dropoff locations", "error");
      return;
    }
    setEstimating(true);
    const data = await estimateTripDetails(pickup, dropoff);
    setTripData(data);
    setEstimating(false);
    
    // Zoom map slightly to simulate route focus (pseudo-effect)
    if(mapInstance.current) mapInstance.current.setZoom(12);
  };

  const calculatePrice = (vehicle: VehicleType) => {
    if (!tripData) return 0;
    const base = settings.basePrice;
    const kmPrice = vehicle === VehicleType.OKADA ? 80 : vehicle === VehicleType.KEKE ? 120 : 200;
    const total = (base + (tripData.distance * kmPrice)) * settings.surgeMultiplier;
    return Math.round(total / 100) * 100; // Round to nearest 100
  };

  const handleBook = () => {
    if(!selectedVehicle) return;
    setRideStatus(RideStatus.SEARCHING);
    addToast("Searching for nearby drivers...", "info");

    // Simulation Sequence
    // 1. Searching... (3 seconds)
    setTimeout(() => {
      setRideStatus(RideStatus.ARRIVING);
      addToast("Driver found! Emeka is on his way.", "success");
    }, 3000);

    // 2. Arriving... (3 seconds duration, starts at 3s mark -> ends at 6s)
    setTimeout(() => {
      setRideStatus(RideStatus.IN_PROGRESS);
    }, 6000);
  };

  // Ride Progress Simulation
  useEffect(() => {
    if (rideStatus === RideStatus.IN_PROGRESS) {
      // Moves progress from 0 to 100 in roughly 10 seconds (50 ticks * 200ms)
      const interval = setInterval(() => {
        setProgress(p => {
          if (p >= 100) {
            clearInterval(interval);
            setRideStatus(RideStatus.COMPLETED);
            addToast("Trip completed! Payment processed.", "success");
            return 100;
          }
          return p + 2; // Move 2% every tick
        });
      }, 200);
      return () => clearInterval(interval);
    }
  }, [rideStatus, addToast]);

  const reset = () => {
    setRideStatus(null);
    setTripData(null);
    setSelectedVehicle(null);
    setPickup('');
    setDropoff('');
    setProgress(0);
  };

  return (
    <div className="h-screen flex flex-col md:flex-row bg-gray-100">
      {/* Sidebar / Controls */}
      <div className="w-full md:w-96 bg-white shadow-xl z-20 flex flex-col h-1/2 md:h-full overflow-y-auto">
        <div className="p-6 bg-emerald-700 text-white flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold">Hello, {user.name.split(' ')[0]}</h2>
            <p className="text-emerald-200 text-sm">Where we dey go today?</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setViewMode(viewMode === 'BOOKING' ? 'HISTORY' : 'BOOKING')} 
              className="bg-emerald-800 p-2 rounded hover:bg-emerald-900 transition flex items-center gap-1 text-xs font-bold"
              title={viewMode === 'BOOKING' ? "View History" : "Back to Booking"}
            >
              {viewMode === 'BOOKING' ? <History size={18} /> : <ArrowLeft size={18} />}
            </button>
            <button onClick={onLogout} className="text-xs bg-emerald-800 px-3 py-1 rounded hover:bg-emerald-900">Logout</button>
          </div>
        </div>

        <div className="p-6 flex-1">
          {viewMode === 'HISTORY' ? (
            <div className="space-y-4 animate-fade-in">
              <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2 mb-4">
                <History className="text-emerald-600" size={20} />
                Ride History
              </h3>
              
              {MOCK_RIDE_HISTORY.length === 0 ? (
                <p className="text-gray-500 text-center py-10">No rides yet.</p>
              ) : (
                MOCK_RIDE_HISTORY.map(ride => (
                  <div key={ride.id} className="border border-gray-100 rounded-xl p-4 shadow-sm bg-white hover:shadow-md transition">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2 text-gray-500 text-xs">
                        <Calendar size={14} />
                        <span>{ride.date}</span>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        ride.status === RideStatus.COMPLETED ? 'bg-emerald-100 text-emerald-800' :
                        ride.status === RideStatus.CANCELLED ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {ride.status}
                      </span>
                    </div>

                    <div className="space-y-2 mb-3">
                      <div className="flex gap-2 items-start">
                        <MapPin size={16} className="text-emerald-600 mt-0.5" />
                        <span className="text-sm font-medium text-gray-800">{ride.pickup}</span>
                      </div>
                      <div className="flex gap-2 items-start">
                        <Navigation size={16} className="text-gray-400 mt-0.5" />
                        <span className="text-sm font-medium text-gray-800">{ride.dropoff}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center border-t pt-3 mt-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{VEHICLE_ICONS[ride.vehicleType]}</span>
                        <span className="text-xs text-gray-500 capitalize">{ride.vehicleType.toLowerCase()}</span>
                      </div>
                      <div className="font-bold text-emerald-700">
                        {CURRENCY}{ride.fare.toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            // Booking View
            !rideStatus ? (
              <div className="space-y-6">
                {/* Inputs */}
                <div className="space-y-4">
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3.5 text-emerald-600" size={20} />
                    <input 
                      className="w-full pl-10 p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition"
                      placeholder="Pickup Location"
                      value={pickup}
                      onChange={e => setPickup(e.target.value)}
                    />
                  </div>
                  <div className="relative">
                    <Navigation className="absolute left-3 top-3.5 text-emerald-600" size={20} />
                    <input 
                      className="w-full pl-10 p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition"
                      placeholder="Dropoff Destination"
                      value={dropoff}
                      onChange={e => setDropoff(e.target.value)}
                    />
                  </div>
                  <button 
                    onClick={handleEstimate}
                    disabled={estimating}
                    className="w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 transition flex justify-center items-center gap-2"
                  >
                    {estimating ? <span className="animate-spin">⏳</span> : 'Check Fares'}
                  </button>
                </div>

                {/* Estimate Results */}
                {tripData && (
                  <div className="animate-fade-in">
                    <div className="bg-emerald-50 p-4 rounded-lg mb-4 text-sm text-emerald-800 border border-emerald-100">
                      <div className="flex justify-between font-bold mb-2">
                        <span>{tripData.distance} km</span>
                        <span>{tripData.duration} mins</span>
                      </div>
                      <p className="text-xs italic">{tripData.traffic}</p>
                    </div>

                    <h3 className="font-bold text-gray-700 mb-3">Select Ride</h3>
                    <div className="space-y-3">
                      {[VehicleType.OKADA, VehicleType.KEKE, VehicleType.BUS].map(v => (
                        <div 
                          key={v}
                          onClick={() => setSelectedVehicle(v)}
                          className={`p-4 border-2 rounded-xl cursor-pointer flex justify-between items-center transition hover:shadow-md ${selectedVehicle === v ? 'border-emerald-600 bg-emerald-50' : 'border-gray-100'}`}
                        >
                          <div className="flex items-center gap-4">
                            <span className="text-3xl">{VEHICLE_ICONS[v]}</span>
                            <div>
                              <p className="font-bold capitalize">{v.toLowerCase()}</p>
                              <p className="text-xs text-gray-500">Fast arrival</p>
                            </div>
                          </div>
                          <p className="font-bold text-lg">{CURRENCY}{calculatePrice(v).toLocaleString()}</p>
                        </div>
                      ))}
                    </div>

                    <button 
                      onClick={handleBook}
                      disabled={!selectedVehicle}
                      className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold mt-6 shadow-lg hover:bg-emerald-700 disabled:opacity-50 transition"
                    >
                      Confirm Booking
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // Active Ride View
              <div className="h-full flex flex-col">
                <div className="bg-white border rounded-xl p-6 shadow-sm mb-6 text-center">
                  <div className="text-4xl mb-2 animate-bounce">{rideStatus === RideStatus.SEARCHING ? '🔍' : VEHICLE_ICONS[selectedVehicle!]}</div>
                  <h3 className="font-bold text-xl text-emerald-800">
                    {rideStatus === RideStatus.SEARCHING ? 'Finding your ride...' : 
                     rideStatus === RideStatus.ARRIVING ? 'Driver Arriving!' : 
                     rideStatus === RideStatus.IN_PROGRESS ? 'On trip...' : 'Trip Ended'}
                  </h3>
                  <p className="text-gray-500 text-sm mt-1">
                    {rideStatus === RideStatus.SEARCHING ? 'Scanning nearby drivers' : 'Toyota Camry • LND-420-AB'}
                  </p>
                </div>

                {rideStatus === RideStatus.IN_PROGRESS && (
                  <div className="mb-6">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Pickup</span>
                      <span>Dropoff</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-600 transition-all duration-200" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p className="text-center text-xs mt-2 text-gray-400">{100 - progress}% remaining</p>
                  </div>
                )}

                {rideStatus === RideStatus.COMPLETED && (
                  <div className="text-center">
                     <p className="text-gray-600 mb-4">You arrived safely!</p>
                     <button onClick={reset} className="bg-emerald-600 text-white px-8 py-2 rounded-lg font-bold">Book New Ride</button>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 relative bg-gray-200">
         <div ref={mapRef} className="w-full h-full" />
         {/* Overlay gradient for style */}
         <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-black/10 to-transparent pointer-events-none"></div>
      </div>
    </div>
  );
};