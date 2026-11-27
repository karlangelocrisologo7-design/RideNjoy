import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Stop } from '../stops/stop.entity';
import { Vehicle } from '../vehicles/vehicle.entity';
import { RouteStop } from './route-stop.entity';
import { Route } from './route.entity';
import { RoutesController } from './routes.controller';
import { RoutesService } from './routes.service';

@Module({
  imports: [TypeOrmModule.forFeature([Route, RouteStop, Stop, Vehicle])],
  controllers: [RoutesController],
  providers: [RoutesService],
})
export class RoutesModule {}
