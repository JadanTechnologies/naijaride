import React, { useState } from 'react';
import { Role, VehicleType } from '../types';
import { Shield, Smartphone, MapPin, Upload, X } from 'lucide-react';
import { MOCK_PASSENGER, MOCK_DRIVER, MOCK_ADMIN, VEHICLE_ICONS } from '../constants';

interface AuthProps {
  onLogin: (user: any) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<Role>(Role.PASSENGER);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [isSignup, setIsSignup] = useState(false);

  // Mock Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  
  const handleDemoLogin = (role: Role) => {
    if (role === Role.PASSENGER) onLogin(MOCK_PASSENGER);
    if (role === Role.DRIVER) onLogin(MOCK_DRIVER);
    if (role === Role.ADMIN) onLogin(MOCK_ADMIN);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Navigation */}
      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <h1 className="text-3xl font-black text-emerald-800 tracking-tighter">Naija<span className="text-emerald-500">Go</span></h1>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-emerald-800 text-white px-6 py-2 rounded-full font-medium hover:bg-emerald-900 transition"
        >
          Login / Signup
        </button>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
        <div className="z-10 max-w-3xl">
          <h2 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
            Move around <span className="text-emerald-600">Naija</span> with ease.
          </h2>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            Whether na Keke for street runs, Okada for sharp movement, or Bus for long journey, we get you covered. Reliable rides, sharp sharp.
          </p>
          <div className="flex gap-4 justify-center">
            <button 
              onClick={() => { setShowModal(true); setActiveTab(Role.PASSENGER); }}
              className="bg-emerald-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-emerald-700 shadow-lg hover:-translate-y-1 transition"
            >
              Book a Ride
            </button>
            <button 
              onClick={() => { setShowModal(true); setActiveTab(Role.DRIVER); }}
              className="bg-white text-emerald-800 border-2 border-emerald-100 px-8 py-4 rounded-xl font-bold text-lg hover:border-emerald-600 hover:bg-emerald-50 transition"
            >
              Become a Driver
            </button>
          </div>
        </div>

        {/* 3D Traffic Animation Background */}
        <div className="absolute bottom-0 w-full h-48 bg-gray-100 border-t-4 border-gray-300">
          <div className="absolute top-1/2 w-full border-t-2 border-dashed border-gray-400"></div>
          
          {/* Moving Vehicles */}
          <div className="absolute top-10 text-6xl animate-drive-slow opacity-80">
            {VEHICLE_ICONS[VehicleType.BUS]}
          </div>
          <div className="absolute top-20 text-5xl animate-drive-medium opacity-90 delay-75">
            {VEHICLE_ICONS[VehicleType.KEKE]}
          </div>
          <div className="absolute top-28 text-4xl animate-drive-fast delay-150">
            {VEHICLE_ICONS[VehicleType.OKADA]}
          </div>
        </div>
      </main>

      {/* Features */}
      <section className="bg-emerald-900 text-white py-20 px-4">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-12">
          <div className="text-center">
            <div className="bg-emerald-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">Safe & Secure</h3>
            <p className="text-emerald-200">Verified drivers and real-time trip tracking for your peace of mind.</p>
          </div>
          <div className="text-center">
            <div className="bg-emerald-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Smartphone size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">Easy to Use</h3>
            <p className="text-emerald-200">Book a ride in seconds. Pay with cash or transfer. No stress.</p>
          </div>
          <div className="text-center">
            <div className="bg-emerald-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">Naija Wide</h3>
            <p className="text-emerald-200">From Lagos to Abuja, we are expanding to serve you better.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 text-center">
        <div className="flex justify-center gap-6 mb-4">
          <button onClick={() => setShowPrivacy(true)} className="hover:text-white">Privacy Policy</button>
          <button onClick={() => setShowPrivacy(true)} className="hover:text-white">Refund Policy</button>
        </div>
        <p>&copy; 2024 NaijaGo. All rights reserved.</p>
      </footer>

      {/* Auth Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl relative">
            <div className="flex border-b">
              {[Role.PASSENGER, Role.DRIVER, Role.ADMIN].map((r) => (
                <button 
                  key={r}
                  onClick={() => setActiveTab(r)}
                  className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider ${activeTab === r ? 'bg-emerald-600 text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                >
                  {r}
                </button>
              ))}
            </div>
            
            <div className="p-8">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
                {isSignup ? 'Create Account' : 'Welcome Back'}
              </h3>

              <div className="space-y-4">
                {isSignup && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input type="text" className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Enter your name" value={name} onChange={e => setName(e.target.value)} />
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <input type="email" className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)} />
                </div>

                {isSignup && activeTab === Role.DRIVER && (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-emerald-500 cursor-pointer transition">
                    <Upload className="mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500">Upload Driver's License</p>
                    <input type="file" className="hidden" />
                  </div>
                )}

                <button className="w-full bg-emerald-600 text-white py-3 rounded-lg font-bold hover:bg-emerald-700 transition shadow-lg">
                  {isSignup ? 'Sign Up' : 'Login'}
                </button>

                <div className="text-center mt-4">
                  <p className="text-sm text-gray-500">
                    {isSignup ? 'Already have an account?' : 'New here?'}
                    <button onClick={() => setIsSignup(!isSignup)} className="text-emerald-600 font-bold ml-1 hover:underline">
                      {isSignup ? 'Login' : 'Create Account'}
                    </button>
                  </p>
                </div>

                {/* Quick Demo Login */}
                <div className="mt-6 pt-6 border-t">
                  <p className="text-xs text-center text-gray-400 mb-3 uppercase font-bold tracking-widest">Quick Test Access</p>
                  <button onClick={() => handleDemoLogin(activeTab)} className="w-full bg-gray-100 text-gray-700 py-2 rounded border border-gray-200 hover:bg-gray-200 text-sm font-medium">
                    Demo Login as {activeTab}
                  </button>
                </div>
              </div>
            </div>
            
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>
        </div>
      )}

      {/* Policies Modal */}
      {showPrivacy && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-xl max-w-lg w-full">
            <h3 className="text-xl font-bold mb-4">Policies</h3>
            <p className="text-gray-600 mb-6">
              This is a demo application. No real personal data is processed. 
              Refunds are processed within 24 hours. Privacy is our top priority.
            </p>
            <button onClick={() => setShowPrivacy(false)} className="bg-gray-900 text-white px-6 py-2 rounded-lg w-full">Close</button>
          </div>
        </div>
      )}
    </div>
  );
};
