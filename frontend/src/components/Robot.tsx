import { Direction } from '../types';

interface RobotProps {
  facing: Direction;
}

const ROTATION: Record<Direction, string> = {
  NORTH: 'rotate-0',
  EAST: 'rotate-90',
  SOUTH: 'rotate-180',
  WEST: '-rotate-90',
};

export function Robot({ facing }: RobotProps) {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className={`transition-transform duration-200 ${ROTATION[facing]}`}>
        <svg
          viewBox="0 0 64 64"
          className="w-12 h-12"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Robot body */}
          <rect
            x="16"
            y="24"
            width="32"
            height="32"
            rx="4"
            fill="#2d3e4f"
            stroke="#4fd1c5"
            strokeWidth="2"
          />
          {/* Robot head */}
          <rect
            x="20"
            y="12"
            width="24"
            height="16"
            rx="4"
            fill="#2d3e4f"
            stroke="#4fd1c5"
            strokeWidth="2"
          />
          {/* Eyes */}
          <circle cx="26" cy="20" r="3" fill="#4fd1c5" />
          <circle cx="38" cy="20" r="3" fill="#4fd1c5" />
          {/* Direction arrow (pointing up = NORTH) */}
          <path
            d="M32 4 L38 12 L26 12 Z"
            fill="#4fd1c5"
          />
          {/* Antenna */}
          <line
            x1="32"
            y1="12"
            x2="32"
            y2="6"
            stroke="#4fd1c5"
            strokeWidth="2"
          />
        </svg>
      </div>
    </div>
  );
}
