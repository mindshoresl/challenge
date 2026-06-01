import { motion, AnimatePresence } from 'motion/react';
import { FilterSelect } from './filter-select';
import { ROVER_OPTIONS, CAMERA_OPTIONS, MISSION_OPTIONS, MEDIA_TYPE_OPTIONS } from './options';
import { Label } from '@/shared/ui/label';
import type { SearchFilters } from '@/entities/search/types';

interface FilterPanelProps {
  open: boolean;
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
}

export function FilterPanel({ open, filters, onFiltersChange }: FilterPanelProps) {
  const update = (patch: Partial<SearchFilters>) => onFiltersChange({ ...filters, ...patch });

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className="overflow-hidden border-t"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 px-4 py-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Año desde</Label>
              <input
                className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                placeholder="2020"
                value={filters.yearStart ?? ''}
                onChange={(e) => update({ yearStart: e.target.value || undefined })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Año hasta</Label>
              <input
                className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                placeholder="2024"
                value={filters.yearEnd ?? ''}
                onChange={(e) => update({ yearEnd: e.target.value || undefined })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Rover</Label>
              <FilterSelect
                value={filters.rover}
                options={ROVER_OPTIONS}
                onChange={(v) => update({ rover: v })}
                placeholder="Seleccionar rover"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Cámara</Label>
              <FilterSelect
                value={filters.camera}
                options={CAMERA_OPTIONS}
                onChange={(v) => update({ camera: v })}
                placeholder="Seleccionar cámara"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Misión</Label>
              <FilterSelect
                value={filters.mission}
                options={MISSION_OPTIONS}
                onChange={(v) => update({ mission: v })}
                placeholder="Seleccionar misión"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Tipo</Label>
              <FilterSelect
                value={filters.mediaType}
                options={MEDIA_TYPE_OPTIONS}
                onChange={(v) => update({ mediaType: v as 'image' | 'video' | undefined })}
                placeholder="Seleccionar tipo"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
