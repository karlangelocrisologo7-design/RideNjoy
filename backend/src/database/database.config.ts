import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

/** TypeORM connection settings read from backend/.env */
export const databaseConfig = (config: ConfigService): TypeOrmModuleOptions => ({
  type: 'mysql',
  host: config.get<string>('DB_HOST', 'localhost'),
  port: Number(config.get('DB_PORT', 3306)),
  username: config.get<string>('DB_USERNAME', 'root'),
  password: config.get<string>('DB_PASSWORD', ''),
  database: config.get<string>('DB_DATABASE', 'ridenjoy'),
  autoLoadEntities: true,
  synchronize: config.get<string>('DB_SYNC') === 'true', // development only
  logging: config.get<string>('DB_LOGGING') === 'true',
});
