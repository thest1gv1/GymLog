import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { resolve } from 'node:path';
import { environmentSchema } from './config/environment.js';
import { DatabaseModule } from './database/database.module.js';
import { WorkoutsModule } from './workouts/workouts.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: resolve(import.meta.dirname, '../../../.env'),
      validationSchema: environmentSchema,
    }),
    DatabaseModule,
    WorkoutsModule,
  ],
})
export class AppModule {}
