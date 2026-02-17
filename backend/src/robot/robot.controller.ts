import { Controller, Get, Post, Body, HttpCode } from '@nestjs/common';
import { IsInt, Min, Max } from 'class-validator';
import { RobotService } from './robot.service';

class PlaceDto {
  @IsInt()
  @Min(0)
  @Max(4)
  x: number;

  @IsInt()
  @Min(0)
  @Max(4)
  y: number;
}

@Controller('robot')
export class RobotController {
  constructor(private readonly robotService: RobotService) {}

  @Get()
  async getRobot() {
    return this.robotService.getRobot();
  }

  @Post('place')
  @HttpCode(200)
  async place(@Body() placeDto: PlaceDto) {
    return this.robotService.place(placeDto.x, placeDto.y);
  }

  @Post('move')
  @HttpCode(200)
  async move() {
    return this.robotService.move();
  }

  @Post('left')
  @HttpCode(200)
  async left() {
    return this.robotService.left();
  }

  @Post('right')
  @HttpCode(200)
  async right() {
    return this.robotService.right();
  }

  @Get('report')
  async report() {
    return this.robotService.report();
  }

  @Get('history')
  async getHistory() {
    return this.robotService.getHistory();
  }
}
