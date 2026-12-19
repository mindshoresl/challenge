import {
  type ImageFiltersResponse,
  LIBRARY_QUERY_MAX_LENGTH,
  ROVER_MISSIONS,
  ROVER_NAMES,
  type Rover,
  type SearchMode,
} from '@orbita/contracts';
import { Select } from '../../../shared/ui/Select';
import type { FilterChanges, FilterValues } from '../lib/searchParams';
import { DebouncedInput } from './DebouncedInput';

interface SearchFiltersProps {
  mode: SearchMode;
  values: FilterValues;
  errors: Partial<Record<string, string>>;
  options: ImageFiltersResponse | undefined;
  onChange: (changes: FilterChanges, options?: { replace?: boolean }) => void;
}

export function SearchFilters(props: SearchFiltersProps) {
  return (
    <form
      aria-label="Filtros de búsqueda"
      onSubmit={(event) => event.preventDefault()}
      className="text-o-ink flex flex-col gap-4"
    >
      {props.mode === 'library' ? <LibraryFilters {...props} /> : <MarsFilters {...props} />}
    </form>
  );
}

function LibraryFilters({ values, errors, options, onChange }: SearchFiltersProps) {
  const type = (changes: FilterChanges) => onChange(changes, { replace: true });

  return (
    <>
      <DebouncedInput
        label="Texto"
        type="search"
        maxLength={LIBRARY_QUERY_MAX_LENGTH}
        placeholder="nebula, apollo 11…"
        value={values.q ?? ''}
        onCommit={(q) => type({ q })}
        error={errors.q}
      />
      <Select
        label="Misión"
        value={values.mission ?? ''}
        onChange={(event) => onChange({ mission: event.target.value })}
      >
        <option value="">Todas</option>
        {options?.missions.map((mission) => (
          <option key={mission.id} value={mission.id}>
            {mission.name}
          </option>
        ))}
      </Select>
      <div className="grid grid-cols-2 gap-2">
        <DebouncedInput
          label="Desde el año"
          inputMode="numeric"
          className="w-full"
          value={values.yearFrom ?? ''}
          onCommit={(yearFrom) => type({ yearFrom })}
          error={errors.yearFrom}
        />
        <DebouncedInput
          label="Hasta el año"
          inputMode="numeric"
          className="w-full"
          value={values.yearTo ?? ''}
          onCommit={(yearTo) => type({ yearTo })}
          error={errors.yearTo}
        />
      </div>
    </>
  );
}

function MarsFilters({ values, errors, options, onChange }: SearchFiltersProps) {
  const rover = options?.rovers.find((item) => item.id === values.rover);
  // Sol and dates exclude each other: choosing one clears the other.
  const byDate = (changes: FilterChanges) =>
    onChange({ ...changes, sol: undefined }, { replace: true });

  return (
    <>
      <Select
        label="Misión (rover)"
        value={values.rover ?? ''}
        onChange={(event) => onChange({ rover: event.target.value, camera: undefined })}
        error={errors.rover}
      >
        {(Object.entries(ROVER_NAMES) as [Rover, string][]).map(([id, name]) => (
          <option key={id} value={id}>
            {ROVER_MISSIONS[id]} · {name}
          </option>
        ))}
      </Select>
      <Select
        label="Cámara"
        value={values.camera ?? ''}
        onChange={(event) => onChange({ camera: event.target.value })}
        error={errors.camera}
      >
        <option value="">Todas</option>
        {rover?.cameras.map((camera) => (
          <option key={camera.id} value={camera.id}>
            {camera.name}
          </option>
        ))}
      </Select>
      <DebouncedInput
        label="Sol (día marciano)"
        inputMode="numeric"
        value={values.sol ?? ''}
        onCommit={(sol) =>
          onChange({ sol, dateFrom: undefined, dateTo: undefined }, { replace: true })
        }
        error={errors.sol}
      />
      <DebouncedInput
        label="Desde la fecha"
        type="date"
        value={values.dateFrom ?? ''}
        onCommit={(dateFrom) => byDate({ dateFrom })}
        error={errors.dateFrom}
      />
      <DebouncedInput
        label="Hasta la fecha"
        type="date"
        value={values.dateTo ?? ''}
        onCommit={(dateTo) => byDate({ dateTo })}
        error={errors.dateTo}
      />
    </>
  );
}
