import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Robot, Direction } from './robot.entity';
import { RobotHistory } from './robot-history.entity';

const TABLE_SIZE = 5;

const DIRECTION_ORDER: Direction[] = [
  Direction.NORTH,
  Direction.EAST,
  Direction.SOUTH,
  Direction.WEST,
];

const MOVE_DELTA: Record<Direction, { dx: number; dy: number }> = {
  [Direction.NORTH]: { dx: 0, dy: 1 },
  [Direction.EAST]: { dx: 1, dy: 0 },
  [Direction.SOUTH]: { dx: 0, dy: -1 },
  [Direction.WEST]: { dx: -1, dy: 0 },
};

@Injectable()
export class RobotService {
  constructor(
    @InjectRepository(Robot)
    private robotRepository: Repository<Robot>,
    @InjectRepository(RobotHistory)
    private historyRepository: Repository<RobotHistory>,
  ) {}

  private isValidPosition(x: number, y: number): boolean {
    return x >= 0 && x < TABLE_SIZE && y >= 0 && y < TABLE_SIZE;
  }

  private async recordHistory(robot: Robot, command: string): Promise<void> {
    const history = this.historyRepository.create({
      robotId: robot.id,
      x: robot.x,
      y: robot.y,
      facing: robot.facing,
      command,
    });
    await this.historyRepository.save(history);
  }

  async getRobot(): Promise<Robot | null> {
    const robots = await this.robotRepository.find({
      order: { id: 'DESC' },
      take: 1,
    });
    return robots[0] || null;
  }

  async place(x: number, y: number): Promise<Robot | null> {
    if (!this.isValidPosition(x, y)) {
      return null;
    }

    // Delete existing robot and its history
    await this.historyRepository.clear();
    await this.robotRepository.clear();

    // Create new robot facing NORTH
    const robot = this.robotRepository.create({
      x,
      y,
      facing: Direction.NORTH,
    });
    const savedRobot = await this.robotRepository.save(robot);
    await this.recordHistory(savedRobot, `PLACE ${x},${y},NORTH`);
    return savedRobot;
  }

  async move(): Promise<Robot | null> {
    const robot = await this.getRobot();
    if (!robot) return null;

    const delta = MOVE_DELTA[robot.facing];
    const newX = robot.x + delta.dx;
    const newY = robot.y + delta.dy;

    if (!this.isValidPosition(newX, newY)) {
      return robot; // Ignore move that would fall off
    }

    robot.x = newX;
    robot.y = newY;
    const savedRobot = await this.robotRepository.save(robot);
    await this.recordHistory(savedRobot, 'MOVE');
    return savedRobot;
  }

  async left(): Promise<Robot | null> {
    const robot = await this.getRobot();
    if (!robot) return null;

    const currentIndex = DIRECTION_ORDER.indexOf(robot.facing);
    const newIndex = (currentIndex - 1 + 4) % 4;
    robot.facing = DIRECTION_ORDER[newIndex];

    const savedRobot = await this.robotRepository.save(robot);
    await this.recordHistory(savedRobot, 'LEFT');
    return savedRobot;
  }

  async right(): Promise<Robot | null> {
    const robot = await this.getRobot();
    if (!robot) return null;

    const currentIndex = DIRECTION_ORDER.indexOf(robot.facing);
    const newIndex = (currentIndex + 1) % 4;
    robot.facing = DIRECTION_ORDER[newIndex];

    const savedRobot = await this.robotRepository.save(robot);
    await this.recordHistory(savedRobot, 'RIGHT');
    return savedRobot;
  }

  async report(): Promise<{ x: number; y: number; facing: Direction; report: string } | null> {
    const robot = await this.getRobot();
    if (!robot) return null;

    return {
      x: robot.x,
      y: robot.y,
      facing: robot.facing,
      report: `${robot.x},${robot.y},${robot.facing}`,
    };
  }

  async getHistory(): Promise<RobotHistory[]> {
    return this.historyRepository.find({
      order: { timestamp: 'ASC' },
    });
  }
}
