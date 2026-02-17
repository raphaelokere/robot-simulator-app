import { RobotReport } from '../types';

interface ReportModalProps {
  report: RobotReport;
  onClose: () => void;
}

export function ReportModal({ report, onClose }: ReportModalProps) {
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-gray-800 p-6 rounded-lg shadow-xl border border-accent"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold text-accent mb-4">Robot Report</h2>
        <div className="space-y-2 text-lg">
          <p>
            <span className="text-gray-400">Position:</span>{' '}
            <span className="text-white font-mono">
              ({report.x}, {report.y})
            </span>
          </p>
          <p>
            <span className="text-gray-400">Facing:</span>{' '}
            <span className="text-white font-mono">{report.facing}</span>
          </p>
          <p className="pt-2 border-t border-gray-700">
            <span className="text-gray-400">Output:</span>{' '}
            <span className="text-accent font-mono font-bold">{report.report}</span>
          </p>
        </div>
        <button
          onClick={onClose}
          className="mt-6 w-full px-4 py-2 bg-accent text-gray-900 font-semibold rounded
                     hover:bg-opacity-90 transition-all duration-150
                     focus:outline-none focus:ring-2 focus:ring-white"
        >
          Close
        </button>
      </div>
    </div>
  );
}
