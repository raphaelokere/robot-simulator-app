interface ControlsProps {
  onLeft: () => void;
  onMove: () => void;
  onRight: () => void;
  onReport: () => void;
  disabled: boolean;
}

export function Controls({ onLeft, onMove, onRight, onReport, disabled }: ControlsProps) {
  return (
    <div className="flex flex-col items-center gap-3 mt-6">
      <div className="flex gap-3">
        <button
          onClick={onLeft}
          disabled={disabled}
          className="px-6 py-2 bg-accent text-gray-900 font-semibold rounded
                     hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed
                     transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-white"
        >
          Left
        </button>
        <button
          onClick={onMove}
          disabled={disabled}
          className="px-6 py-2 bg-accent text-gray-900 font-semibold rounded
                     hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed
                     transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-white"
        >
          Move
        </button>
        <button
          onClick={onRight}
          disabled={disabled}
          className="px-6 py-2 bg-accent text-gray-900 font-semibold rounded
                     hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed
                     transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-white"
        >
          Right
        </button>
      </div>
      <button
        onClick={onReport}
        disabled={disabled}
        className="px-8 py-2 bg-transparent border-2 border-gray-500 text-white font-semibold rounded
                   hover:border-accent hover:text-accent disabled:opacity-50 disabled:cursor-not-allowed
                   transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-accent"
      >
        Report
      </button>
    </div>
  );
}
