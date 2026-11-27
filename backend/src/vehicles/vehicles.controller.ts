import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { type AuthUser, CurrentUser, Roles } from '../common/decorators';
import { Role } from '../common/enums';
import { CreateLocationDto, CreateVehicleDto, QueryLocationsDto, QueryVehiclesDto, ReplaceVehicleDto } from './dto/vehicle.dto';
import { VehiclesService } from './vehicles.service';

@ApiTags('Vehicles')
@ApiBearerAuth()
@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  /** #10 Retrieve vehicles, filtered by route, type or status - Authenticated */
  @Get()
  findAll(@Query() query: QueryVehiclesDto) {
    return this.vehiclesService.findAll(query);
  }

  /** #11 Retrieve one vehicle with its status - Authenticated */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.vehiclesService.findOne(id);
  }

  /** #12 Register a new vehicle - Admin only */
  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateVehicleDto) {
    return this.vehiclesService.create(dto);
  }

  /** #13 Replace all editable details of a vehicle - Admin only */
  @Put(':id')
  @Roles(Role.ADMIN)
  replace(@Param('id', ParseIntPipe) id: number, @Body() dto: ReplaceVehicleDto) {
    return this.vehiclesService.replace(id, dto);
  }

  /** #14 Remove a vehicle from the system - Admin only */
  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.vehiclesService.remove(id);
  }

  /** #15 Send the current GPS position of a vehicle - Driver (assigned vehicle); max 30 per minute */
  @Post(':id/locations')
  @Roles(Role.DRIVER)
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  addLocation(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateLocationDto, @CurrentUser() me: AuthUser) {
    return this.vehiclesService.addLocation(id, dto, me);
  }

  /** #16 Retrieve the latest GPS positions of a vehicle (live tracking) - Authenticated */
  @Get(':id/locations')
  findLocations(@Param('id', ParseIntPipe) id: number, @Query() query: QueryLocationsDto) {
    return this.vehiclesService.findLocations(id, query);
  }
}
