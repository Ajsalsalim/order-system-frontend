const STEPS = ['Order Received', 'Preparing', 'Out for Delivery', 'Delivered'];

interface StatusStepperProps {
  currentStatus: string;
}

export function StatusStepper({ currentStatus }: StatusStepperProps) {
  const currentIndex = STEPS.indexOf(currentStatus);

  return (
    <div className="flex items-center justify-between w-full">
      {STEPS.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isActive = index === currentIndex;

        return (
          <div key={step} className="flex-1 flex flex-col items-center relative">
            {/* Connector line */}
            {index < STEPS.length - 1 && (
              <div
                className={`absolute top-4 left-1/2 w-full h-1 ${
                  isCompleted ? 'bg-orange-500' : 'bg-gray-200'
                }`}
              />
            )}

            {/* Circle */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center z-10 text-sm font-bold border-2 ${
                isCompleted
                  ? 'bg-orange-500 border-orange-500 text-white'
                  : isActive
                  ? 'bg-white border-orange-500 text-orange-500'
                  : 'bg-white border-gray-300 text-gray-400'
              }`}
            >
              {isCompleted ? '✓' : index + 1}
            </div>

            {/* Label */}
            <span
              className={`mt-2 text-xs text-center max-w-[80px] leading-tight ${
                isActive ? 'text-orange-500 font-semibold' : 'text-gray-400'
              }`}
            >
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}
