import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, ChevronDown } from 'lucide-react';
import { Switch } from '@/shared/ui/switch';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { CollectionPanel } from './collection-panel';
import { FilterPanel } from './filter-panel';
import type { SearchFilters } from '@/entities/search/types';
import type { Collection } from '@/entities/collection/types';

interface SearchFormProps {
  value: string;
  onChange: (value: string) => void;
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  semantic: boolean;
  onSemanticChange: (checked: boolean) => void;
  collections: Collection[];
  collectionsError?: string | null;
  selectedCollectionId: string | null;
  onSelectCollection: (id: string | null) => void;
  onCreateCollection: (name: string, description?: string) => Promise<Collection>;
  onDeleteCollection: (id: string) => Promise<void>;
}

export function SearchForm({
  value,
  onChange,
  filters,
  onFiltersChange,
  semantic,
  onSemanticChange,
  collections,
  collectionsError,
  selectedCollectionId,
  onSelectCollection,
  onCreateCollection,
  onDeleteCollection,
}: SearchFormProps) {
  const [showFilters, setShowFilters] = useState(false);
  const [showCollections, setShowCollections] = useState(false);

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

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
        <button
          onClick={() => setShowCollections(!showCollections)}
          className="flex items-center gap-1 text-xs font-medium"
        >
          {selectedCollectionId && <span className="size-1.5 rounded-full bg-primary" />}
          Colecciones
          <ChevronDown className="size-3" />
        </button>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-1 text-xs font-medium"
        >
          {activeFilterCount > 0 && <span className="size-1.5 rounded-full bg-primary" />}
          Filtros{activeFilterCount > 0 && ` (${activeFilterCount})`}
          <ChevronDown className="size-3" />
        </button>
      </div>

      <CollectionPanel
        open={showCollections}
        collections={collections}
        error={collectionsError}
        selectedCollectionId={selectedCollectionId}
        onSelectCollection={onSelectCollection}
        onCreateCollection={onCreateCollection}
        onDeleteCollection={onDeleteCollection}
      />

      <FilterPanel open={showFilters} filters={filters} onFiltersChange={onFiltersChange} />
    </motion.div>
  );
}
