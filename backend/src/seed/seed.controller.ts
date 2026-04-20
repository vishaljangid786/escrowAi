import { Controller, Get } from '@nestjs/common';
import { SeedService } from './seed.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Seed')
@Controller('seed')
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Get('run')
  @ApiOperation({ summary: 'Seed the database with comprehensive mock data' })
  async runSeed() {
    return this.seedService.run();
  }

  @Get('reset')
  @ApiOperation({ summary: 'Clear all data from the database' })
  async resetDb() {
    return this.seedService.reset();
  }
}
