# Toy Robot Simulator - Technical Deep Dive

## Architecture Overview

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│                 │  HTTP   │                 │  SQL    │                 │
│  React Frontend │ ◄─────► │  NestJS Backend │ ◄─────► │  SQLite Database│
│  (Port 3000)    │  REST   │  (Port 3001)    │         │  (robot.db)     │
└─────────────────┘         └─────────────────┘         └─────────────────┘
```

### Why This Stack?

**Frontend - React + TypeScript + Vite**
- React: Component-based architecture fits the UI well (grid cells, robot, controls are natural components)
- TypeScript: Type safety for robot state (Direction enum, coordinates)
- Vite: Fast HMR for development, simple configuration
- Tailwind: Rapid styling without writing custom CSS

**Backend - NestJS + TypeORM + SQLite**
- NestJS: Structured architecture with decorators, dependency injection, built-in validation
- TypeORM: ORM that works seamlessly with NestJS, handles migrations
- SQLite: File-based database, no setup required, perfect for this use case

---

## Backend Architecture

### Directory Structure
```
backend/src/
├── main.ts              # App bootstrap, CORS config
├── app.module.ts        # Root module, database config
└── robot/
    ├── robot.module.ts          # Module definition
    ├── robot.controller.ts      # HTTP endpoints
    ├── robot.service.ts         # Business logic
    ├── robot.entity.ts          # Robot table schema
    └── robot-history.entity.ts  # History table schema
```

### Database Schema

**Robot Table**
```sql
CREATE TABLE robot (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  x INTEGER NOT NULL,           -- 0-4
  y INTEGER NOT NULL,           -- 0-4
  facing VARCHAR NOT NULL,      -- NORTH, EAST, SOUTH, WEST
  createdAt DATETIME,
  updatedAt DATETIME
);
```

**RobotHistory Table**
```sql
CREATE TABLE robot_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  robotId INTEGER,              -- Foreign key to robot
  x INTEGER NOT NULL,
  y INTEGER NOT NULL,
  facing VARCHAR NOT NULL,
  command VARCHAR NOT NULL,     -- e.g., "PLACE 0,0,NORTH", "MOVE", "LEFT"
  timestamp DATETIME,
  FOREIGN KEY (robotId) REFERENCES robot(id) ON DELETE CASCADE
);
```

### Core Logic Explained

#### Direction Management
```typescript
// Directions are ordered clockwise for rotation logic
const DIRECTION_ORDER = ['NORTH', 'EAST', 'SOUTH', 'WEST'];

// LEFT rotation: Move backwards in array (with wrap-around)
// NORTH(0) -> WEST(3), EAST(1) -> NORTH(0), etc.
const newIndex = (currentIndex - 1 + 4) % 4;

// RIGHT rotation: Move forwards in array (with wrap-around)
// NORTH(0) -> EAST(1), WEST(3) -> NORTH(0), etc.
const newIndex = (currentIndex + 1) % 4;
```

**Why this approach?**
- Using an array with modulo arithmetic is cleaner than switch statements
- Adding 4 before modulo handles negative numbers (JavaScript quirk)
- Easy to extend if we ever needed diagonal directions

#### Movement Logic
```typescript
const MOVE_DELTA = {
  NORTH: { dx: 0, dy: 1 },   // Y increases going north
  EAST:  { dx: 1, dy: 0 },   // X increases going east
  SOUTH: { dx: 0, dy: -1 },  // Y decreases going south
  WEST:  { dx: -1, dy: 0 },  // X decreases going west
};

// Move calculation
const newX = robot.x + MOVE_DELTA[robot.facing].dx;
const newY = robot.y + MOVE_DELTA[robot.facing].dy;
```

**Why this approach?**
- Lookup table is O(1) and readable
- Separates direction logic from movement logic
- Easy to test each direction independently

#### Boundary Validation
```typescript
private isValidPosition(x: number, y: number): boolean {
  return x >= 0 && x < 5 && y >= 0 && y < 5;
}
```

**Key Points:**
- Called before PLACE (reject invalid placements)
- Called before MOVE (ignore moves that would fall off)
- Table is 5x5, so valid range is 0-4 for both axes

#### Place Logic
```typescript
async place(x: number, y: number): Promise<Robot | null> {
  // 1. Validate position
  if (!this.isValidPosition(x, y)) return null;

  // 2. Clear existing robot and history (single robot requirement)
  await this.historyRepository.clear();
  await this.robotRepository.clear();

  // 3. Create new robot facing NORTH
  const robot = this.robotRepository.create({
    x, y, facing: Direction.NORTH
  });

  // 4. Save and record history
  const saved = await this.robotRepository.save(robot);
  await this.recordHistory(saved, `PLACE ${x},${y},NORTH`);
  return saved;
}
```

**Design Decision:** Why clear existing robot?
- Spec says "Placing a new robot should delete the old from the UI"
- Simpler than tracking multiple robots
- History is tied to a single robot session

---

## Frontend Architecture

### Component Hierarchy
```
App
├── Table (5x5 grid)
│   └── Robot (positioned in cell)
├── Controls (Left, Move, Right, Report buttons)
└── ReportModal (shows position when Report clicked)
```

### State Management

Using a custom hook `useRobot` instead of Redux/Context:
```typescript
function useRobot() {
  const [robot, setRobot] = useState<Robot | null>(null);
  const [report, setReport] = useState<RobotReport | null>(null);

  // Load robot state on mount
  useEffect(() => {
    robotApi.getRobot().then(setRobot);
  }, []);

  // Keyboard event listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!robot) return;
      switch (e.key) {
        case 'ArrowUp': move(); break;
        case 'ArrowLeft': left(); break;
        case 'ArrowRight': right(); break;
        case 'ArrowDown': getReport(); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [robot, move, left, right, getReport]);

  return { robot, report, place, move, left, right, getReport, clearReport };
}
```

**Why a custom hook?**
- Encapsulates all robot logic in one place
- No prop drilling needed
- Easy to test in isolation
- Simpler than Redux for this scope

### Grid Rendering Logic

The coordinate system has origin (0,0) at bottom-left, but HTML renders top-to-bottom:

```typescript
// Render rows from top (y=4) to bottom (y=0)
const rows = [4, 3, 2, 1, 0];  // Reversed!

{rows.map((y) =>
  cols.map((x) => (
    <Cell
      key={`${x}-${y}`}
      hasRobot={robot?.x === x && robot?.y === y}
      onClick={() => place(x, y)}
    />
  ))
)}
```

**Visual representation:**
```
Row 0 in HTML = y=4 in coordinate system
Row 1 in HTML = y=3 in coordinate system
Row 2 in HTML = y=2 in coordinate system
Row 3 in HTML = y=1 in coordinate system
Row 4 in HTML = y=0 in coordinate system (origin)
```

### Robot Direction Display

Robot component rotates based on facing direction:
```typescript
const ROTATION = {
  NORTH: 'rotate-0',      // Arrow points up
  EAST: 'rotate-90',      // Arrow points right
  SOUTH: 'rotate-180',    // Arrow points down
  WEST: '-rotate-90',     // Arrow points left (or rotate-270)
};
```

---

## API Design

### RESTful Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /robot | Get current state (for page refresh) |
| POST | /robot/place | Place robot (idempotent with same coords) |
| POST | /robot/move | Move forward (state change) |
| POST | /robot/left | Rotate left (state change) |
| POST | /robot/right | Rotate right (state change) |
| GET | /robot/report | Get formatted report |
| GET | /robot/history | Get movement history |

**Why POST for move/left/right instead of PUT/PATCH?**
- These are actions/commands, not updates to a resource
- POST is appropriate for "process this action"
- Returns the new state after the action

### Request/Response Examples

**Place Robot:**
```
POST /robot/place
Body: { "x": 1, "y": 2 }
Response: { "id": 1, "x": 1, "y": 2, "facing": "NORTH", ... }
```

**Move (success):**
```
POST /robot/move
Response: { "id": 1, "x": 1, "y": 3, "facing": "NORTH", ... }
```

**Move (would fall off - returns unchanged state):**
```
POST /robot/move  (robot at y=4 facing NORTH)
Response: { "id": 1, "x": 1, "y": 4, "facing": "NORTH", ... }  // No change
```

**Report:**
```
GET /robot/report
Response: { "x": 1, "y": 3, "facing": "NORTH", "report": "1,3,NORTH" }
```

---

## Testing Strategy

### Unit Tests (18 tests in robot.service.spec.ts)

**Categories:**
1. **Placement tests** - Valid positions, boundary rejection
2. **Movement tests** - Each direction, boundary behavior
3. **Rotation tests** - Left/right from each direction
4. **Report tests** - Format verification
5. **Spec examples** - The 3 examples from the requirements

**Example test structure:**
```typescript
describe('move', () => {
  it('should move north from (0,0) to (0,1)', async () => {
    // Arrange: Robot at 0,0 facing NORTH
    // Act: Call move()
    // Assert: Robot now at 0,1
  });

  it('should not move north from edge (y=4)', async () => {
    // Arrange: Robot at 0,4 facing NORTH
    // Act: Call move()
    // Assert: Robot still at 0,4 (move ignored)
  });
});
```

### Tests I Would Add (Given More Time)

**Backend:**
- Controller tests (mock service, test HTTP layer)
- E2E tests (actual HTTP requests)
- Concurrent request handling
- Invalid input validation (non-integers, out of range)

**Frontend:**
- Component tests with React Testing Library
- Hook tests with renderHook
- Integration tests with MSW (Mock Service Worker)

---

## Key Design Decisions

### 1. Single Robot Approach
**Decision:** Only one robot exists at a time
**Reasoning:**
- Spec says "Placing a new robot should delete the old"
- Simplifies state management
- Clearer UX (no robot selection needed)

### 2. Facing NORTH on Placement
**Decision:** Robot always faces NORTH when placed via grid click
**Reasoning:**
- Spec says clicking "will PLACE the robot... facing north"
- Consistent, predictable behavior
- Could extend to allow direction selection if needed

### 3. Ignore Invalid Moves (vs. Error)
**Decision:** Invalid moves return current state, not an error
**Reasoning:**
- Spec says "Any move that would cause the robot to fall must be ignored"
- Better UX (no error popups for edge cases)
- Frontend doesn't need special error handling

### 4. History Cleared on New Robot
**Decision:** Movement history is cleared when placing a new robot
**Reasoning:**
- History belongs to a specific robot "session"
- Prevents confusion between different placements
- Keeps history table clean

### 5. SQLite for Persistence
**Decision:** Use SQLite instead of PostgreSQL/MySQL
**Reasoning:**
- Spec requires persistence but doesn't specify scale
- Zero configuration (no Docker database needed)
- File-based, easy to reset/backup
- Perfect for single-user demo application

---

## Common Interview Questions

**Q: How does the robot know not to fall off the table?**
A: The `isValidPosition()` function checks if coordinates are within 0-4. It's called before placing and before moving. If a move would result in invalid position, the move is ignored and current state is returned.

**Q: How is direction rotation implemented?**
A: Directions are stored in a clockwise array [NORTH, EAST, SOUTH, WEST]. Left rotation decrements the index (with wraparound), right rotation increments it. Using modulo arithmetic handles the wraparound elegantly.

**Q: Why NestJS instead of Express?**
A: NestJS provides structure (modules, services, controllers), built-in dependency injection, decorators for validation, and better TypeScript support. For a larger application, this organization pays off.

**Q: How does persistence work across page refreshes?**
A: On frontend mount, `useRobot` hook calls `GET /robot` to fetch the current state from the database. The backend always stores the latest state, so refreshing restores the robot's position.

**Q: What happens if someone clicks while the robot is moving?**
A: Each API call is independent. The backend uses the latest database state for each operation. There's no animation delay, so race conditions are unlikely in normal use. For production, you might add optimistic locking.

**Q: How would you scale this for multiple users?**
A: Add user authentication, change the Robot table to include a userId foreign key, and scope all queries by the authenticated user. The architecture already supports this with minimal changes.
