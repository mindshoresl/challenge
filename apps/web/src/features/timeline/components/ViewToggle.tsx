import { SegmentedControl } from '../../../shared/ui/SegmentedControl';
import type { ViewMode } from '../hooks/useViewMode';

const VIEWS = [
  { value: 'grid', label: 'Cuadrícula' },
  { value: 'timeline', label: 'Timeline' },
] as const;

export function ViewToggle({
  view,
  onChange,
}: {
  view: ViewMode;
  onChange: (view: ViewMode) => void;
}) {
  return <SegmentedControl label="Vista" options={VIEWS} value={view} onChange={onChange} />;
}
