import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RobotService } from './robot.service';
import { Robot, Direction } from './robot.entity';
import { RobotHistory } from './robot-history.entity';

describe('RobotService', () => {
  let service: RobotService;
  let robotRepository: jest.Mocked<Repository<Robot>>;
  let historyRepository: jest.Mocked<Repository<RobotHistory>>;

  const mockRobot: Robot = {
    id: 1,
    x: 0,
    y: 0,
    facing: Direction.NORTH,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockRobotRepo = {
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };

    const mockHistoryRepo = {
      create: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      find: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RobotService,
        { provide: getRepositoryToken(Robot), useValue: mockRobotRepo },
        { provide: getRepositoryToken(RobotHistory), useValue: mockHistoryRepo },
      ],
    }).compile();

    service = module.get<RobotService>(RobotService);
    robotRepository = module.get(getRepositoryToken(Robot));
    historyRepository = module.get(getRepositoryToken(RobotHistory));
  });

  describe('place', () => {
    it('should place robot at valid position', async () => {
      const newRobot = { ...mockRobot, x: 2, y: 3 };
      robotRepository.create.mockReturnValue(newRobot);
      robotRepository.save.mockResolvedValue(newRobot);
      historyRepository.create.mockReturnValue({} as RobotHistory);
      historyRepository.save.mockResolvedValue({} as RobotHistory);

      const result = await service.place(2, 3);

      expect(result).toEqual(newRobot);
      expect(robotRepository.delete).toHaveBeenCalled();
      expect(historyRepository.delete).toHaveBeenCalled();
    });

    it('should reject placement outside table (x > 4)', async () => {
      const result = await service.place(5, 0);
      expect(result).toBeNull();
    });

    it('should reject placement outside table (y < 0)', async () => {
      const result = await service.place(0, -1);
      expect(result).toBeNull();
    });

    it('should reject placement at negative x', async () => {
      const result = await service.place(-1, 0);
      expect(result).toBeNull();
    });
  });

  describe('move', () => {
    it('should move north from (0,0) to (0,1)', async () => {
      const robot = { ...mockRobot, x: 0, y: 0, facing: Direction.NORTH };
      robotRepository.find.mockResolvedValue([robot]);
      robotRepository.save.mockImplementation(async (r) => r as Robot);
      historyRepository.create.mockReturnValue({} as RobotHistory);
      historyRepository.save.mockResolvedValue({} as RobotHistory);

      const result = await service.move();

      expect(result?.x).toBe(0);
      expect(result?.y).toBe(1);
    });

    it('should move east from (0,0) to (1,0)', async () => {
      const robot = { ...mockRobot, x: 0, y: 0, facing: Direction.EAST };
      robotRepository.find.mockResolvedValue([robot]);
      robotRepository.save.mockImplementation(async (r) => r as Robot);
      historyRepository.create.mockReturnValue({} as RobotHistory);
      historyRepository.save.mockResolvedValue({} as RobotHistory);

      const result = await service.move();

      expect(result?.x).toBe(1);
      expect(result?.y).toBe(0);
    });

    it('should not move north from edge (y=4)', async () => {
      const robot = { ...mockRobot, x: 0, y: 4, facing: Direction.NORTH };
      robotRepository.find.mockResolvedValue([robot]);

      const result = await service.move();

      expect(result?.y).toBe(4); // Position unchanged
      expect(robotRepository.save).not.toHaveBeenCalled();
    });

    it('should not move west from edge (x=0)', async () => {
      const robot = { ...mockRobot, x: 0, y: 0, facing: Direction.WEST };
      robotRepository.find.mockResolvedValue([robot]);

      const result = await service.move();

      expect(result?.x).toBe(0);
      expect(robotRepository.save).not.toHaveBeenCalled();
    });

    it('should return null if no robot placed', async () => {
      robotRepository.find.mockResolvedValue([]);
      const result = await service.move();
      expect(result).toBeNull();
    });
  });

  describe('left', () => {
    it('should rotate from NORTH to WEST', async () => {
      const robot = { ...mockRobot, facing: Direction.NORTH };
      robotRepository.find.mockResolvedValue([robot]);
      robotRepository.save.mockImplementation(async (r) => r as Robot);
      historyRepository.create.mockReturnValue({} as RobotHistory);
      historyRepository.save.mockResolvedValue({} as RobotHistory);

      const result = await service.left();

      expect(result?.facing).toBe(Direction.WEST);
    });

    it('should rotate from WEST to SOUTH', async () => {
      const robot = { ...mockRobot, facing: Direction.WEST };
      robotRepository.find.mockResolvedValue([robot]);
      robotRepository.save.mockImplementation(async (r) => r as Robot);
      historyRepository.create.mockReturnValue({} as RobotHistory);
      historyRepository.save.mockResolvedValue({} as RobotHistory);

      const result = await service.left();

      expect(result?.facing).toBe(Direction.SOUTH);
    });
  });

  describe('right', () => {
    it('should rotate from NORTH to EAST', async () => {
      const robot = { ...mockRobot, facing: Direction.NORTH };
      robotRepository.find.mockResolvedValue([robot]);
      robotRepository.save.mockImplementation(async (r) => r as Robot);
      historyRepository.create.mockReturnValue({} as RobotHistory);
      historyRepository.save.mockResolvedValue({} as RobotHistory);

      const result = await service.right();

      expect(result?.facing).toBe(Direction.EAST);
    });

    it('should rotate from WEST to NORTH', async () => {
      const robot = { ...mockRobot, facing: Direction.WEST };
      robotRepository.find.mockResolvedValue([robot]);
      robotRepository.save.mockImplementation(async (r) => r as Robot);
      historyRepository.create.mockReturnValue({} as RobotHistory);
      historyRepository.save.mockResolvedValue({} as RobotHistory);

      const result = await service.right();

      expect(result?.facing).toBe(Direction.NORTH);
    });
  });

  describe('report', () => {
    it('should return formatted report', async () => {
      const robot = { ...mockRobot, x: 2, y: 3, facing: Direction.EAST };
      robotRepository.find.mockResolvedValue([robot]);

      const result = await service.report();

      expect(result).toEqual({
        x: 2,
        y: 3,
        facing: Direction.EAST,
        report: '2,3,EAST',
      });
    });

    it('should return null if no robot', async () => {
      robotRepository.find.mockResolvedValue([]);
      const result = await service.report();
      expect(result).toBeNull();
    });
  });

  describe('example scenarios from spec', () => {
    it('Example a: PLACE 0,0,NORTH -> MOVE -> REPORT = 0,1,NORTH', async () => {
      // Simulate: PLACE 0,0,NORTH
      let robot = { ...mockRobot, x: 0, y: 0, facing: Direction.NORTH };
      robotRepository.find.mockResolvedValue([robot]);
      robotRepository.save.mockImplementation(async (r) => {
        robot = r as Robot;
        return robot;
      });
      historyRepository.create.mockReturnValue({} as RobotHistory);
      historyRepository.save.mockResolvedValue({} as RobotHistory);

      // MOVE
      await service.move();

      // REPORT
      robotRepository.find.mockResolvedValue([robot]);
      const result = await service.report();

      expect(result?.report).toBe('0,1,NORTH');
    });

    it('Example b: PLACE 0,0,NORTH -> LEFT -> REPORT = 0,0,WEST', async () => {
      let robot = { ...mockRobot, x: 0, y: 0, facing: Direction.NORTH };
      robotRepository.find.mockResolvedValue([robot]);
      robotRepository.save.mockImplementation(async (r) => {
        robot = r as Robot;
        return robot;
      });
      historyRepository.create.mockReturnValue({} as RobotHistory);
      historyRepository.save.mockResolvedValue({} as RobotHistory);

      // LEFT
      await service.left();

      // REPORT
      robotRepository.find.mockResolvedValue([robot]);
      const result = await service.report();

      expect(result?.report).toBe('0,0,WEST');
    });

    it('Example c: PLACE 1,2,NORTH -> MOVE -> MOVE -> RIGHT -> MOVE -> REPORT = 2,4,EAST', async () => {
      let robot = { ...mockRobot, x: 1, y: 2, facing: Direction.NORTH };
      robotRepository.find.mockResolvedValue([robot]);
      robotRepository.save.mockImplementation(async (r) => {
        robot = r as Robot;
        return robot;
      });
      historyRepository.create.mockReturnValue({} as RobotHistory);
      historyRepository.save.mockResolvedValue({} as RobotHistory);

      // MOVE (1,2 -> 1,3)
      await service.move();
      robotRepository.find.mockResolvedValue([robot]);

      // MOVE (1,3 -> 1,4)
      await service.move();
      robotRepository.find.mockResolvedValue([robot]);

      // RIGHT (NORTH -> EAST)
      await service.right();
      robotRepository.find.mockResolvedValue([robot]);

      // MOVE (1,4 -> 2,4)
      await service.move();
      robotRepository.find.mockResolvedValue([robot]);

      // REPORT
      const result = await service.report();

      expect(result?.report).toBe('2,4,EAST');
    });
  });
});
