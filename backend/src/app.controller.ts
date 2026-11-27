import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from './common/decorators';

@ApiTags('Health')
@Public()
@Controller()
export class AppController {
  /** Public health check */
  @Get()
  health() {
    return { name: 'RideNJoy API', version: 'v1', status: 'ok', timestamp: new Date().toISOString() };
  }
}
