import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Public, Roles } from '../common/decorators';
import { Role } from '../common/enums';
import { AddRouteStopDto, CreateRouteDto, QueryRoutesDto, UpdateRouteDto } from './dto/route.dto';
import { RoutesService } from './routes.service';

@ApiTags('Routes')
@ApiBearerAuth()
@Controller('routes')
export class RoutesController {
  constructor(private readonly routesService: RoutesService) {}

  /** #17 Search routes by origin and/or destination - Public */
  @Get()
  @Public()
  findAll(@Query() query: QueryRoutesDto) {
    return this.routesService.findAll(query);
  }

  /** #18 Retrieve one route with its fare and distance - Public */
  @Get(':id')
  @Public()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.routesService.findOne(id);
  }

  /** #19 Create a new route - Admin only */
  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateRouteDto) {
    return this.routesService.create(dto);
  }

  /** #20 Update selected fields of a route (e.g. fare) - Admin only */
  @Patch(':id')
  @Roles(Role.ADMIN)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRouteDto) {
    return this.routesService.update(id, dto);
  }

  /** #21 Delete a route - Admin only */
  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.routesService.remove(id);
  }

  /** #24 Retrieve the stops of a route in order - Public */
  @Get(':id/stops')
  @Public()
  findStops(@Param('id', ParseIntPipe) id: number) {
    return this.routesService.findStops(id);
  }

  /** #25 Add a stop to a route at a given position - Admin only */
  @Post(':id/stops')
  @Roles(Role.ADMIN)
  addStop(@Param('id', ParseIntPipe) id: number, @Body() dto: AddRouteStopDto) {
    return this.routesService.addStop(id, dto);
  }
}
