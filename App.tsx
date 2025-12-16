import React, { useState } from 'react';
import { User, Role, Driver, GlobalSettings, DriverStatus, VehicleType } from './types';
import { MOCK_DRIVER } from './constants';
import { Auth } from './views/Auth';
import { PassengerPortal } from './views/PassengerPortal';
import { DriverPortal } from './views/DriverPortal';
import { AdminDashboard } from './views/AdminDashboard';
import { ChatWidget } from './components/ChatWidget';
import { Toast } from './components/Toast';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Application "Database" State
  const [drivers, setDrivers] = useState<Driver[]>([
    MOCK_DRIVER,
    { ...MOCK_DRIVER, id: 'd2', name: 'Sola Bus', vehicleType: VehicleType.BUS, status: DriverStatus.PENDING, earnings: 0 },
    { ...MOCK_DRIVER, id: 'd3', name: 'Musa Bike', vehicleType: VehicleType.OKADA, status: DriverStatus.SUSPENDED, earnings: 2000 },
  ]);

  const [settings, setSettings] = useState<GlobalSettings>({
    basePrice: 500,
    surgeMultiplier: 1.0,
    commissionRate: 0.20
  });

  const [toast, setToast] = useState<{msg: string, type: 'success'|'error'|'info'} | null>(null);

  const showToast = (msg: string, type: 'success'|'error'|'info' = 'info') => {
    setToast({ msg, type });
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    showToast(`Welcome back, ${user.name}!`, 'success');
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  // View Routing
  const renderView = () => {
    if (!currentUser) return <Auth onLogin={handleLogin} />;

    switch (currentUser.role) {
      case Role.PASSENGER:
        return <PassengerPortal user={currentUser} settings={settings} addToast={showToast} onLogout={handleLogout} />;
      
      case Role.DRIVER:
        // Merge mock driver status with local state to persist status changes
        const driverState = drivers.find(d => d.id === currentUser.id) || currentUser as Driver;
        return <DriverPortal driver={driverState} settings={settings} addToast={showToast} onLogout={handleLogout} />;
      
      case Role.ADMIN:
        return <AdminDashboard 
          admin={currentUser} 
          drivers={drivers} 
          setDrivers={setDrivers}
          settings={settings}
          setSettings={setSettings}
          onLogout={handleLogout} 
          addToast={showToast}
        />;
      
      default:
        return <div>Error: Unknown Role</div>;
    }
  };

  return (
    <div className="font-sans text-gray-900">
      {renderView()}
      
      {/* Global Utilities */}
      {currentUser && currentUser.role === Role.PASSENGER && <ChatWidget />}
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default App;
