/** Values come from the ENUM columns of the Laboratory 04 Data Dictionary. */
export enum Role {
  PASSENGER = 'Passenger',
  DRIVER = 'Driver',
  ADMIN = 'Admin',
}

export enum DriverStatus {
  AVAILABLE = 'Available',
  ON_TRIP = 'OnTrip',
  OFFLINE = 'Offline',
}

export enum VehicleType {
  JEEPNEY = 'Jeepney',
  BUS = 'Bus',
  UV_EXPRESS = 'UV Express',
  TRICYCLE = 'Tricycle',
}

export enum VehicleStatus {
  ACTIVE = 'Active',
  MAINTENANCE = 'Maintenance',
  INACTIVE = 'Inactive',
}

export enum NotificationType {
  ARRIVAL = 'Arrival',
  DELAY = 'Delay',
  ROUTE_UPDATE = 'RouteUpdate',
  SYSTEM = 'System',
}
