import { Driver } from '../drivers/driver.entity';
import { Notification } from '../notifications/notification.entity';
import { RouteStop } from '../routes/route-stop.entity';
import { Route } from '../routes/route.entity';
import { Stop } from '../stops/stop.entity';
import { User } from '../users/user.entity';
import { VehicleLocation } from '../vehicles/vehicle-location.entity';
import { Vehicle } from '../vehicles/vehicle.entity';

/** All 8 tables of the Laboratory 04 database design. */
export const ENTITIES = [User, Driver, Route, Vehicle, Stop, RouteStop, VehicleLocation, Notification];
