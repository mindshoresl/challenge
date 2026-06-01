import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ChevronDown } from 'lucide-react';
import { Switch } from '@/shared/ui/switch';
import { FilterSelect } from './filter-select';
import { ROVER_OPTIONS, CAMERA_OPTIONS, MISSION_OPTIONS, MEDIA_TYPE_OPTIONS } from './options';
import type { SearchFilters } from '@/entities/search/types';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';

interface SearchFormProps {
  value: string;
  onChange: (value: string) => void;
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  semantic: boolean;
  onSemanticChange: (checked: boolean) => void;
}

export function SearchForm({
  value,
  onChange,
  filters,
  onFiltersChange,
  semantic,
  onSemanticChange,
}: SearchFormProps) {
  const [showFilters, setShowFilters] = useState(false);

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const update = (patch: Partial<SearchFilters>) => onFiltersChange({ ...filters, ...patch });

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full rounded-xl border bg-card text-card-foreground shadow-none"
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <Search className="size-5 shrink-0 text-muted-foreground" />
        <Input
          className="flex-1 !bg-transparent border-none text-sm outline-none placeholder:text-muted-foreground"
          placeholder="Busca fotos del espacio, misiones y mucho más..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <Label className="flex items-center gap-2 whitespace-nowrap text-xs text-muted-foreground">
          <Switch checked={semantic} onCheckedChange={onSemanticChange} size="sm" />
          Búsqueda semántica
        </Label>
      </div>

      <div className="flex items-center gap-4 border-t px-4 py-2">
        <span className="flex items-center gap-1 text-xs font-medium">
          Descargar <ChevronDown className="size-3" />
        </span>
        <span className="flex items-center gap-1 text-xs font-medium">
          Colecciones <ChevronDown className="size-3" />
        </span>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-1 text-xs font-medium"
        >
          {activeFilterCount > 0 && <span className="size-1.5 rounded-full bg-primary" />}
          Filtros{activeFilterCount > 0 && ` (${activeFilterCount})`}
          <ChevronDown className="size-3" />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {showFilters && (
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
    </motion.div>
  );
}
