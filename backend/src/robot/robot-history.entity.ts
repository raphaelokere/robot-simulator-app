import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { Robot, Direction } from './robot.entity';

@Entity()
export class RobotHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  robotId: number;

  @Column({ type: 'integer' })
  x: number;

  @Column({ type: 'integer' })
  y: number;

  @Column({ type: 'varchar' })
  facing: Direction;

  @Column({ type: 'varchar' })
  command: string;

  @CreateDateColumn()
  timestamp: Date;

  @ManyToOne(() => Robot, { onDelete: 'CASCADE' })
  robot: Robot;
}
