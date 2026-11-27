import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { type AuthUser, CurrentUser, Roles } from '../common/decorators';
import { Role } from '../common/enums';
import { DriversService } from './drivers.service';
import { CreateDriverDto, QueryDriversDto, UpdateDriverDto } from './dto/driver.dto';

@ApiTags('Drivers')
@ApiBearerAuth()
@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  /** #6 Retrieve drivers, optionally filtered by status - Authenticated */
  @Get()
  findAll(@Query() query: QueryDriversDto) {
    return this.driversService.findAll(query);
  }

  /** #7 Retrieve one driver - Authenticated */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.driversService.findOne(id);
  }

  /** #8 Register a driver profile for an existing user account - Admin only */
  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateDriverDto) {
    return this.driversService.create(dto);
  }

  /** #9 Update a driver's status or license details - Driver (own) or Admin */
  @Patch(':id')
  @Roles(Role.DRIVER, Role.ADMIN)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDriverDto, @CurrentUser() me: AuthUser) {
    return this.driversService.update(id, dto, me);
  }
}
