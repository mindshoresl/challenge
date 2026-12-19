import { SegmentedControl } from '../../../shared/ui/SegmentedControl';
import type { ExploreMode } from '../lib/exploreMode';

const MODES: readonly { value: ExploreMode; label: string }[] = [
  { value: 'library', label: 'Archivo NASA' },
  { value: 'mars', label: 'Rovers en Marte' },
  { value: 'describe', label: 'Describir' },
];

interface ModeTabsProps {
  mode: ExploreMode;
  onChange: (mode: ExploreMode) => void;
}

export function ModeTabs({ mode, onChange }: ModeTabsProps) {
  return <SegmentedControl label="Dónde buscar" options={MODES} value={mode} onChange={onChange} />;
}
