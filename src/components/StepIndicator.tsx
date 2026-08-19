const STEPS = ["Agency Context", "Application Questions", "Review & Export"];

export function StepIndicator({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-2 sm:gap-4">
      {STEPS.map((label, i) => {
        const stepNum = i + 1;
        const isActive = stepNum === current;
        const isDone = stepNum < current;
        return (
          <li key={label} className="flex items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold border ${
                  isDone
                    ? "bg-navy border-navy text-white"
                    : isActive
                      ? "border-navy text-navy bg-white"
                      : "border-line text-ink-soft bg-white"
                }`}
              >
                {isDone ? "✓" : stepNum}
              </span>
              <span
                className={`hidden sm:inline text-sm font-medium ${
                  isActive ? "text-navy-deep" : "text-ink-soft"
                }`}
              >
                {label}
              </span>
            </div>
            {stepNum !== STEPS.length && <span className="h-px w-6 sm:w-10 bg-line" />}
          </li>
        );
      })}
    </ol>
  );
}
