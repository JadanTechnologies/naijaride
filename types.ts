export enum Role {
  PASSENGER = 'PASSENGER',
  DRIVER = 'DRIVER',
  ADMIN = 'ADMIN'
}

export enum VehicleType {
  KEKE = 'KEKE',
  OKADA = 'OKADA',
  BUS = 'BUS'
}

export enum RideStatus {
  SEARCHING = 'SEARCHING',
  ACCEPTED = 'ACCEPTED',
  ARRIVING = 'ARRIVING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum DriverStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
}

export interface Driver extends User {
  vehicleType: VehicleType;
  status: DriverStatus;
  licenseUrl?: string;
  earnings: number;
  isOnline: boolean;
  rating: number;
  totalRides: number;
}

export interface Ride {
  id: string;
  passengerId: string;
  driverId?: string;
  pickup: string;
  dropoff: string;
  fare: number;
  distance: string;
  duration: string;
  vehicleType: VehicleType;
  status: RideStatus;
  date: string;
}

export interface WithdrawalRequest {
  id: string;
  driverId: string;
  driverName: string;
  amount: number;
  status: 'PENDING' | 'PAID';
  date: string;
}

export interface GlobalSettings {
  basePrice: number;
  surgeMultiplier: number;
  commissionRate: number;
}
