import { User, Driver, Role, VehicleType, DriverStatus, Ride, RideStatus } from './types';

export const CURRENCY = "₦";

export const LAGOS_COORDS: [number, number] = [6.5244, 3.3792];

export const MOCK_PASSENGER: User = {
  id: 'u1',
  name: 'Chioma Jesus',
  email: 'chioma@example.com',
  role: Role.PASSENGER,
  phone: '08012345678'
};

export const MOCK_DRIVER: Driver = {
  id: 'd1',
  name: 'Emeka Driver',
  email: 'emeka@example.com',
  role: Role.DRIVER,
  vehicleType: VehicleType.KEKE,
  status: DriverStatus.ACTIVE,
  earnings: 15000,
  isOnline: false,
  rating: 4.8,
  totalRides: 142
};

export const MOCK_ADMIN: User = {
  id: 'a1',
  name: 'Admin Boss',
  email: 'admin@naijago.com',
  role: Role.ADMIN
};

export const INITIAL_WITHDRAWALS = [
  { id: 'w1', driverId: 'd2', driverName: 'Sola Bus', amount: 5000, status: 'PENDING', date: '2023-10-25' },
  { id: 'w2', driverId: 'd3', driverName: 'Musa Bike', amount: 2500, status: 'PAID', date: '2023-10-24' },
] as any[];

export const VEHICLE_ICONS = {
  [VehicleType.KEKE]: '🛺',
  [VehicleType.OKADA]: '🏍️',
  [VehicleType.BUS]: '🚌'
};

export const MOCK_RIDE_HISTORY: Ride[] = [
  {
    id: 'r1',
    passengerId: 'u1',
    driverId: 'd1',
    pickup: 'Ikeja City Mall',
    dropoff: 'Maryland Mall',
    fare: 1500,
    distance: '5.2 km',
    duration: '25 mins',
    vehicleType: VehicleType.KEKE,
    status: RideStatus.COMPLETED,
    date: '2023-10-24 14:30'
  },
  {
    id: 'r2',
    passengerId: 'u1',
    driverId: 'd2',
    pickup: 'Victoria Island',
    dropoff: 'Lekki Phase 1',
    fare: 2500,
    distance: '8.1 km',
    duration: '40 mins',
    vehicleType: VehicleType.BUS,
    status: RideStatus.COMPLETED,
    date: '2023-10-22 09:15'
  },
  {
    id: 'r3',
    passengerId: 'u1',
    driverId: 'd3',
    pickup: 'Surulere',
    dropoff: 'Yaba Tech',
    fare: 800,
    distance: '3.5 km',
    duration: '15 mins',
    vehicleType: VehicleType.OKADA,
    status: RideStatus.CANCELLED,
    date: '2023-10-20 18:45'
  }
];
