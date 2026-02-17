import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RobotModule } from './robot/robot.module';
import { Robot } from './robot/robot.entity';
import { RobotHistory } from './robot/robot-history.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env.DATABASE_PATH || 'robot.db',
      entities: [Robot, RobotHistory],
      synchronize: true,
    }),
    RobotModule,
  ],
})
export class AppModule {}
