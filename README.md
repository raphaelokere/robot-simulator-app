# Toy Robot Simulator

A full-stack application that simulates a toy robot moving on a 5x5 square tabletop.

## Features

- **5x5 Interactive Grid**: Click any cell to place the robot
- **Robot Controls**: Move forward, rotate left/right, and get position report
- **Keyboard Support**: Arrow keys for control (↑ Move, ← Left, → Right, ↓ Report)
- **Persistence**: Robot position saved to SQLite database and restored on page refresh
- **History Tracking**: All robot movements are recorded

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: NestJS + TypeORM + SQLite

## Running Locally

### Prerequisites

- Node.js 18+ (tested with Node.js 20+)
- npm

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd toy-robot-simulator

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Starting the Application

**Option 1: Run in separate terminals**

Terminal 1 - Start the backend:
```bash
cd backend
npm run start:dev
```
Backend runs at http://localhost:3001

Terminal 2 - Start the frontend:
```bash
cd frontend
npm run dev
```
Frontend runs at http://localhost:3000

**Option 2: Using Docker**

```bash
docker-compose up --build
```
- Frontend: http://localhost:3000
- Backend: http://localhost:3001

### Running Tests

```bash
# Backend tests (18 tests)
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## How to Use

1. **Place Robot**: Click any cell on the 5x5 grid. The robot appears facing NORTH (arrow pointing up)

2. **Move Robot**: Click "Move" button or press ↑ arrow key. Robot moves one space in the direction it's facing. Movement is ignored if it would cause the robot to fall off the table.

3. **Rotate Robot**: Click "Left"/"Right" buttons or press ←/→ arrow keys. Robot rotates 90° without moving.

4. **Get Report**: Click "Report" button or press ↓ arrow key. A modal shows the position (X, Y, FACING).

5. **Persistence**: Refresh the page - the robot remains in its last position.

## Test Cases (from specification)

| Test | Steps | Expected Output |
|------|-------|-----------------|
| A | Place at (0,0), Move, Report | 0,1,NORTH |
| B | Place at (0,0), Left, Report | 0,0,WEST |
| C | Place at (1,2), Move, Move, Right, Move, Report | 2,4,EAST |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/robot` | Get current robot state |
| POST | `/robot/place` | Place robot (body: `{"x": 0, "y": 0}`) |
| POST | `/robot/move` | Move robot forward |
| POST | `/robot/left` | Rotate robot 90° left |
| POST | `/robot/right` | Rotate robot 90° right |
| GET | `/robot/report` | Get position report |
| GET | `/robot/history` | Get movement history |

## Project Structure

```
toy-robot-simulator/
├── backend/                  # NestJS API
│   ├── src/
│   │   ├── robot/           # Robot module
│   │   │   ├── robot.controller.ts
│   │   │   ├── robot.service.ts
│   │   │   ├── robot.service.spec.ts  # Unit tests
│   │   │   ├── robot.entity.ts
│   │   │   └── robot-history.entity.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── package.json
├── frontend/                 # React app
│   ├── src/
│   │   ├── components/      # UI components (Table, Robot, Controls)
│   │   ├── hooks/           # useRobot hook
│   │   ├── services/        # API client
│   │   └── types/           # TypeScript types
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Assumptions

1. **Single Robot**: Only one robot exists at a time. Placing a new robot removes the previous one.
2. **Initial Direction**: Robot always starts facing NORTH when placed via grid click.
3. **History Reset**: Movement history is cleared when a new robot is placed.
4. **Arrow Down**: Maps to REPORT command for keyboard convenience.
5. **Origin**: (0,0) is at the bottom-left (SOUTH WEST) corner of the grid.

## Additional Tests (Would Write Given More Time)

### Backend
- `robot.controller.spec.ts`: Test all controller endpoints with mocked service
- E2E tests for full API workflow
- Test concurrent requests handling
- Test invalid input validation (out of bounds, invalid types)

### Frontend
- `Table.test.tsx`: Test grid rendering and click handling
- `Controls.test.tsx`: Test button states and click handlers
- `useRobot.test.ts`: Test hook state management
- Integration tests with MSW for API mocking
