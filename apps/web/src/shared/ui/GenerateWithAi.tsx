import { Button } from './Button';
import { SparkleIcon } from './icons';
import { LoadingStatus, Skeleton } from './Skeleton';

interface GenerateWithAiProps {
  label: string;
  busyLabel: string;
  busyHint: string;
  isGenerating: boolean;
  errorMessage?: string;
  onGenerate: () => void;
}

/** Generating is always a click, never automatic: it spends a limited quota. */
export function GenerateWithAi({
  label,
  busyLabel,
  busyHint,
  isGenerating,
  errorMessage,
  onGenerate,
}: GenerateWithAiProps) {
  if (isGenerating) {
    return (
      <LoadingStatus label={busyLabel} className="flex flex-col gap-2.5">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-2/3" />
        <p className="text-o-muted text-sm">{busyHint}</p>
      </LoadingStatus>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      {errorMessage && (
        <p role="alert" className="text-o-danger">
          {errorMessage}
        </p>
      )}
      {/* Nebula, the colour of everything the AI does, so it never competes with the main action. */}
      <Button
        variant="secondary"
        className="border-o-nebula hover:border-o-nebula hover:bg-o-nebula hover:text-o-void"
        onClick={onGenerate}
      >
        <SparkleIcon className="text-o-nebula group-hover/button:text-o-void size-4" />
        {errorMessage ? 'Reintentar' : label}
      </Button>
    </div>
  );
}
