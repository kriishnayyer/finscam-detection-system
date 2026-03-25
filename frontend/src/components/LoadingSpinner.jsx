export function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="flex items-center gap-3 text-sm font-medium text-ink/70">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink/20 border-t-ink" />
      <span>{label}</span>
    </div>
  );
}

