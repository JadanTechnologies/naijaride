import React, { useState } from 'react';
import { User, Driver, WithdrawalRequest, GlobalSettings, DriverStatus, VehicleType } from '../types';
import { CURRENCY, INITIAL_WITHDRAWALS } from '../constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, DollarSign, Settings, AlertTriangle } from 'lucide-react';

interface AdminDashboardProps {
  admin: User;
  drivers: Driver[]; // In a real app this would come from an API
  setDrivers: React.Dispatch<React.SetStateAction<Driver[]>>;
  settings: GlobalSettings;
  setSettings: React.Dispatch<React.SetStateAction<GlobalSettings>>;
  onLogout: () => void;
  addToast: (msg: string, type: 'success' | 'error') => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ drivers, setDrivers, settings, setSettings, onLogout, addToast }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'drivers' | 'finance' | 'settings'>('overview');
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>(INITIAL_WITHDRAWALS);

  // Stats
  const totalRevenue = 1540000;
  const activeDrivers = drivers.filter(d => d.status === DriverStatus.ACTIVE).length;
  
  // Chart Data
  const revenueData = [
    { name: 'Mon', amt: 40000 }, { name: 'Tue', amt: 30000 }, { name: 'Wed', amt: 60000 },
    { name: 'Thu', amt: 45000 }, { name: 'Fri', amt: 90000 }, { name: 'Sat', amt: 120000 }, { name: 'Sun', amt: 80000 },
  ];
  
  const vehicleData = [
    { name: 'Keke', value: drivers.filter(d => d.vehicleType === VehicleType.KEKE).length || 5 },
    { name: 'Okada', value: drivers.filter(d => d.vehicleType === VehicleType.OKADA).length || 8 },
    { name: 'Bus', value: drivers.filter(d => d.vehicleType === VehicleType.BUS).length || 3 },
  ];
  const COLORS = ['#059669', '#10b981', '#34d399'];

  const handleDriverAction = (id: string, action: 'APPROVE' | 'SUSPEND') => {
    setDrivers(prev => prev.map(d => {
      if (d.id === id) {
        return { ...d, status: action === 'APPROVE' ? DriverStatus.ACTIVE : DriverStatus.SUSPENDED };
      }
      return d;
    }));
    addToast(`Driver ${action === 'APPROVE' ? 'Approved' : 'Suspended'}`, 'success');
  };

  const payWithdrawal = (id: string) => {
    setWithdrawals(prev => prev.map(w => w.id === id ? { ...w, status: 'PAID' } : w));
    addToast("Payment Marked as Completed", 'success');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-emerald-900 text-white hidden md:flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-black">NaijaGo Admin</h1>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          {[
            { id: 'overview', icon: Users, label: 'Overview' },
            { id: 'drivers', icon: Users, label: 'Drivers' },
            { id: 'finance', icon: DollarSign, label: 'Finance' },
            { id: 'settings', icon: Settings, label: 'Settings' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-800'}`}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4">
          <button onClick={onLogout} className="w-full text-center text-emerald-300 hover:text-white">Logout</button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-8 capitalize">{activeTab}</h2>

        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <p className="text-gray-500 mb-1">Total Revenue</p>
                <h3 className="text-3xl font-bold">{CURRENCY}{totalRevenue.toLocaleString()}</h3>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <p className="text-gray-500 mb-1">Active Drivers</p>
                <h3 className="text-3xl font-bold">{activeDrivers}</h3>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <p className="text-gray-500 mb-1">Pending Requests</p>
                <h3 className="text-3xl font-bold">{drivers.filter(d => d.status === DriverStatus.PENDING).length}</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-80">
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h4 className="font-bold mb-4">Weekly Revenue</h4>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="amt" fill="#059669" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h4 className="font-bold mb-4">Vehicle Distribution</h4>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={vehicleData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {vehicleData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'drivers' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Vehicle</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Earnings</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map(driver => (
                  <tr key={driver.id} className="border-b hover:bg-gray-50">
                    <td className="p-4 font-medium">{driver.name}</td>
                    <td className="p-4 capitalize">{driver.vehicleType}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        driver.status === DriverStatus.ACTIVE ? 'bg-emerald-100 text-emerald-800' :
                        driver.status === DriverStatus.PENDING ? 'bg-orange-100 text-orange-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {driver.status}
                      </span>
                    </td>
                    <td className="p-4">{CURRENCY}{driver.earnings.toLocaleString()}</td>
                    <td className="p-4 flex gap-2">
                      {driver.status === DriverStatus.PENDING && (
                        <button onClick={() => handleDriverAction(driver.id, 'APPROVE')} className="text-emerald-600 hover:underline text-sm font-bold">Approve</button>
                      )}
                      {driver.status === DriverStatus.ACTIVE && (
                        <button onClick={() => handleDriverAction(driver.id, 'SUSPEND')} className="text-red-600 hover:underline text-sm font-bold">Suspend</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'finance' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
             <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-4">Driver</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.map(w => (
                  <tr key={w.id} className="border-b">
                    <td className="p-4">{w.driverName}</td>
                    <td className="p-4 font-bold">{CURRENCY}{w.amount.toLocaleString()}</td>
                    <td className="p-4">{w.date}</td>
                    <td className="p-4">
                      <span className={`text-xs font-bold px-2 py-1 rounded ${w.status === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {w.status}
                      </span>
                    </td>
                    <td className="p-4">
                      {w.status === 'PENDING' && (
                        <button onClick={() => payWithdrawal(w.id)} className="bg-black text-white px-3 py-1 rounded text-xs hover:bg-gray-800">Pay Now</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-white p-8 rounded-xl shadow-sm max-w-xl">
            <h3 className="font-bold text-lg mb-6">Global Pricing & Config</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Base Price ({CURRENCY})</label>
                <input 
                  type="number" 
                  value={settings.basePrice} 
                  onChange={(e) => setSettings({...settings, basePrice: Number(e.target.value)})}
                  className="w-full border p-3 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Commission Rate (%)</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={settings.commissionRate * 100} 
                  onChange={(e) => setSettings({...settings, commissionRate: Number(e.target.value) / 100})}
                  className="w-full border p-3 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Surge Multiplier (x)</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="range" 
                    min="1" max="5" step="0.1"
                    value={settings.surgeMultiplier} 
                    onChange={(e) => setSettings({...settings, surgeMultiplier: Number(e.target.value)})}
                    className="w-full"
                  />
                  <span className="font-bold text-xl">{settings.surgeMultiplier}x</span>
                </div>
                {settings.surgeMultiplier > 1.5 && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertTriangle size={12}/> High surge may reduce demand.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
