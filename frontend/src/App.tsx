import { Table } from './components/Table';
import { Controls } from './components/Controls';
import { ReportModal } from './components/ReportModal';
import { useRobot } from './hooks/useRobot';

function App() {
  const {
    robot,
    report,
    loading,
    error,
    place,
    move,
    left,
    right,
    getReport,
    clearReport,
  } = useRobot();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-accent text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header instruction */}
        <div className="bg-gray-800 text-gray-300 text-center py-3 px-4 rounded-lg mb-6">
          Click to place the robot, use the buttons or arrows to move
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-red-900 text-red-200 text-center py-2 px-4 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Table grid */}
        <div className="flex justify-center">
          <Table robot={robot} onCellClick={place} />
        </div>

        {/* Control buttons */}
        <Controls
          onLeft={left}
          onMove={move}
          onRight={right}
          onReport={getReport}
          disabled={!robot}
        />

        {/* Keyboard hint */}
        <div className="text-center text-gray-500 text-sm mt-6">
          <p>Keyboard controls: Arrow keys (↑ Move, ← Left, → Right, ↓ Report)</p>
        </div>
      </div>

      {/* Report modal */}
      {report && <ReportModal report={report} onClose={clearReport} />}
    </div>
  );
}

export default App;
