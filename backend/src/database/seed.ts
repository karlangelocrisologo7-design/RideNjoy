/**
 * Demo data loader:  npm run seed
 * WARNING: drops and recreates every RideNJoy table, then inserts sample data.
 * Use it only on a local development database.
 */
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { AppModule } from '../app.module';
import { DriverStatus, NotificationType, Role, VehicleStatus, VehicleType } from '../common/enums';
import { Driver } from '../drivers/driver.entity';
import { Notification } from '../notifications/notification.entity';
import { RouteStop } from '../routes/route-stop.entity';
import { Route } from '../routes/route.entity';
import { Stop } from '../stops/stop.entity';
import { User } from '../users/user.entity';
import { BCRYPT_ROUNDS } from '../users/users.service';
import { VehicleLocation } from '../vehicles/vehicle-location.entity';
import { Vehicle } from '../vehicles/vehicle.entity';

const logger = new Logger('Seed');
const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000);

async function seed() {
  if (process.env.NODE_ENV === 'production') throw new Error('Refusing to seed a production database');
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
  const ds = app.get(DataSource);
  logger.warn(`Dropping and recreating all tables in "${ds.options.database}"...`);
  await ds.synchronize(true);

  const hash = (p: string) => bcrypt.hash(p, BCRYPT_ROUNDS);
  const users = ds.getRepository(User);

  // ---------------- users (one per role + a second passenger)
  const [admin, ramon, jose, maria, ana] = await users.save([
    users.create({ firstName: 'Transport', lastName: 'Administrator', email: 'admin@ridenjoy.test', passwordHash: await hash('Admin@1234'), phoneNumber: '+639170000001', role: Role.ADMIN }),
    users.create({ firstName: 'Ramon', lastName: 'Villanueva', email: 'ramon.villanueva@ridenjoy.test', passwordHash: await hash('Driver@1234'), phoneNumber: '+639170000002', role: Role.DRIVER }),
    users.create({ firstName: 'Jose', lastName: 'Dizon', email: 'jose.dizon@ridenjoy.test', passwordHash: await hash('Driver@1234'), phoneNumber: '+639170000003', role: Role.DRIVER }),
    users.create({ firstName: 'Maria', lastName: 'Santos', email: 'maria.santos@ridenjoy.test', passwordHash: await hash('Commute@2026'), phoneNumber: '+639171234567', role: Role.PASSENGER }),
    users.create({ firstName: 'Ana', lastName: 'Reyes', email: 'ana.reyes@ridenjoy.test', passwordHash: await hash('Commute@2026'), phoneNumber: '+639181112222', role: Role.PASSENGER }),
  ]);

  // ---------------- drivers
  const drivers = ds.getRepository(Driver);
  const [dRamon, dJose] = await drivers.save([
    drivers.create({ userId: ramon.userId, licenseNumber: 'N03-12-345678', licenseExpiry: '2028-05-30', driverStatus: DriverStatus.AVAILABLE }),
    drivers.create({ userId: jose.userId, licenseNumber: 'N04-15-987654', licenseExpiry: '2027-11-12', driverStatus: DriverStatus.ON_TRIP }),
  ]);

  // ---------------- routes
  const routes = ds.getRepository(Route);
  const [alabang, imus, tagaytay] = await routes.save([
    routes.create({ routeName: 'Dasmariñas - Alabang', origin: 'Pala-pala Terminal, Dasmariñas', destination: 'Alabang Town Center', distanceKm: 18.5, baseFare: 45 }),
    routes.create({ routeName: 'Dasmariñas - Imus', origin: 'Pala-pala Terminal, Dasmariñas', destination: 'Imus Public Market', distanceKm: 11.2, baseFare: 30 }),
    routes.create({ routeName: 'Dasmariñas - Tagaytay', origin: 'Pala-pala Terminal, Dasmariñas', destination: 'Tagaytay Rotonda', distanceKm: 32, baseFare: 70 }),
  ]);

  // ---------------- stops + ordered route stops (M:N)
  const stops = ds.getRepository(Stop);
  const [pala, smDasma, imusMarket, atc, zapote, rotonda] = await stops.save([
    stops.create({ stopName: 'Pala-pala Terminal', latitude: 14.3294, longitude: 120.9367, landmark: 'Beside the public market' }),
    stops.create({ stopName: 'SM Dasmariñas', latitude: 14.3006, longitude: 120.9563, landmark: 'Main entrance, Aguinaldo Hwy' }),
    stops.create({ stopName: 'Imus Public Market', latitude: 14.4297, longitude: 120.9367, landmark: 'Near Imus Cathedral' }),
    stops.create({ stopName: 'Alabang Town Center', latitude: 14.4245, longitude: 121.029, landmark: 'Jeepney bay, Madrigal Ave' }),
    stops.create({ stopName: 'Zapote Junction', latitude: 14.4614, longitude: 120.9649, landmark: 'Below the Zapote flyover' }),
    stops.create({ stopName: 'Tagaytay Rotonda', latitude: 14.1153, longitude: 120.9621, landmark: 'Beside the rotunda park' }),
  ]);
  const rs = ds.getRepository(RouteStop);
  await rs.save([
    rs.create({ routeId: alabang.routeId, stopId: pala.stopId, stopOrder: 1 }),
    rs.create({ routeId: alabang.routeId, stopId: smDasma.stopId, stopOrder: 2 }),
    rs.create({ routeId: alabang.routeId, stopId: zapote.stopId, stopOrder: 3 }),
    rs.create({ routeId: alabang.routeId, stopId: atc.stopId, stopOrder: 4 }),
    rs.create({ routeId: imus.routeId, stopId: pala.stopId, stopOrder: 1 }),
    rs.create({ routeId: imus.routeId, stopId: imusMarket.stopId, stopOrder: 2 }),
    rs.create({ routeId: tagaytay.routeId, stopId: pala.stopId, stopOrder: 1 }),
    rs.create({ routeId: tagaytay.routeId, stopId: rotonda.stopId, stopOrder: 2 }),
  ]);

  // ---------------- vehicles
  const vehicles = ds.getRepository(Vehicle);
  const [nbc, daa] = await vehicles.save([
    vehicles.create({ plateNumber: 'NBC 1234', vehicleType: VehicleType.JEEPNEY, capacity: 22, vehicleStatus: VehicleStatus.ACTIVE, driverId: dRamon.driverId, routeId: alabang.routeId }),
    vehicles.create({ plateNumber: 'DAA 5678', vehicleType: VehicleType.JEEPNEY, capacity: 20, vehicleStatus: VehicleStatus.ACTIVE, driverId: dJose.driverId, routeId: alabang.routeId }),
    vehicles.create({ plateNumber: 'UVX 9012', vehicleType: VehicleType.UV_EXPRESS, capacity: 16, vehicleStatus: VehicleStatus.MAINTENANCE, driverId: null, routeId: imus.routeId }),
    vehicles.create({ plateNumber: 'TGY 3456', vehicleType: VehicleType.BUS, capacity: 50, vehicleStatus: VehicleStatus.ACTIVE, driverId: null, routeId: tagaytay.routeId }),
  ]);

  // ---------------- GPS history (a few recent positions)
  const locations = ds.getRepository(VehicleLocation);
  const track: [number, number, number, number, number][] = [
    [nbc.vehicleId, 14.3294, 120.9367, 0, 12],
    [nbc.vehicleId, 14.3101, 120.9502, 28.4, 8],
    [nbc.vehicleId, 14.3312, 120.9401, 32.5, 2],
    [daa.vehicleId, 14.4401, 120.9630, 35.2, 6],
    [daa.vehicleId, 14.4614, 120.9649, 18.7, 1],
  ];
  for (const [vehicleId, latitude, longitude, speedKph, ago] of track) {
    const loc = await locations.save(locations.create({ vehicleId, latitude, longitude, speedKph }));
    await locations.update(loc.locationId, { recordedAt: minutesAgo(ago) });
  }

  // ---------------- notifications
  const notifications = ds.getRepository(Notification);
  const notes: [number, string, string, NotificationType, boolean, number][] = [
    [maria.userId, 'Jeepney arriving', 'NBC 1234 (Dasmariñas - Alabang) is about 5 minutes away from Pala-pala Terminal.', NotificationType.ARRIVAL, false, 3],
    [maria.userId, 'Heavy traffic', 'Trips on Dasmariñas - Alabang are delayed by about 15 minutes near Zapote.', NotificationType.DELAY, true, 120],
    [ana.userId, 'Welcome to RideNJoy', 'Search a route and track your ride in real time.', NotificationType.SYSTEM, false, 1440],
  ];
  for (const [userId, title, message, notificationType, isRead, ago] of notes) {
    const n = await notifications.save(notifications.create({ userId, title, message, notificationType, isRead }));
    await notifications.update(n.notificationId, { sentAt: minutesAgo(ago) });
  }

  await ds.query('UPDATE user SET CreatedAt = ?', [minutesAgo(60 * 24 * 30)]);

  logger.log('Seed complete. Demo logins (local development only):');
  console.table([
    { role: admin.role, email: admin.email, password: 'Admin@1234' },
    { role: ramon.role, email: ramon.email, password: 'Driver@1234', note: 'assigned to NBC 1234' },
    { role: jose.role, email: jose.email, password: 'Driver@1234', note: 'assigned to DAA 5678' },
    { role: maria.role, email: maria.email, password: 'Commute@2026' },
    { role: ana.role, email: ana.email, password: 'Commute@2026' },
  ]);
  await app.close();
}

seed().catch((err) => {
  logger.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
