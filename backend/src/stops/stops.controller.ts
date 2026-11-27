import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Public, Roles } from '../common/decorators';
import { Role } from '../common/enums';
import { CreateStopDto, QueryStopsDto } from './dto/stop.dto';
import { StopsService } from './stops.service';

@ApiTags('Stops')
@ApiBearerAuth()
@Controller('stops')
export class StopsController {
  constructor(private readonly stopsService: StopsService) {}

  /** #22 Retrieve all stops and terminals - Public */
  @Get()
  @Public()
  findAll(@Query() query: QueryStopsDto) {
    return this.stopsService.findAll(query);
  }

  /** #23 Add a new stop - Admin only */
  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateStopDto) {
    return this.stopsService.create(dto);
  }
}
