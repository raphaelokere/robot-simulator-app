import { Robot as RobotComponent } from './Robot';
import { Robot } from '../types';

interface TableProps {
  robot: Robot | null;
  onCellClick: (x: number, y: number) => void;
}

const TABLE_SIZE = 5;

export function Table({ robot, onCellClick }: TableProps) {
  // Grid rows are rendered from top to bottom, but Y=4 should be at top
  const rows = Array.from({ length: TABLE_SIZE }, (_, i) => TABLE_SIZE - 1 - i);
  const cols = Array.from({ length: TABLE_SIZE }, (_, i) => i);

  return (
    <div className="bg-table-bg p-4 rounded-lg border-2 border-yellow-500">
      <div className="grid grid-cols-5 gap-1">
        {rows.map((y) =>
          cols.map((x) => {
            const hasRobot = robot && robot.x === x && robot.y === y;
            return (
              <button
                key={`${x}-${y}`}
                onClick={() => onCellClick(x, y)}
                className={`
                  w-16 h-16 md:w-20 md:h-20
                  bg-cell-bg border border-cell-border
                  rounded-sm
                  hover:bg-opacity-80 hover:border-accent
                  transition-colors duration-150
                  focus:outline-none focus:ring-2 focus:ring-accent
                  ${hasRobot ? 'bg-opacity-100' : ''}
                `}
                aria-label={`Cell ${x},${y}${hasRobot ? ' (robot here)' : ''}`}
              >
                {hasRobot && <RobotComponent facing={robot.facing} />}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
