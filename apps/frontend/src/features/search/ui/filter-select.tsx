import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Popover, PopoverTrigger, PopoverContent } from '@/shared/ui/popover';
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/shared/ui/command';

interface FilterSelectProps {
  value?: string;
  options: { value: string; label: string }[];
  onChange: (value: string | undefined) => void;
  placeholder?: string;
}

export function FilterSelect({
  value,
  options,
  onChange,
  placeholder = 'Seleccionar',
}: FilterSelectProps) {
  const [open, setOpen] = useState(false);

  const selected = options.find((o) => o.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-between text-sm font-normal">
          <span className={value ? '' : 'text-muted-foreground'}>
            {selected?.label ?? placeholder}
          </span>
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command>
          <CommandInput placeholder="Buscar…" />
          <CommandList>
            <CommandEmpty>Sin resultados</CommandEmpty>
            <CommandGroup>
              {options.map((opt) => (
                <CommandItem
                  key={opt.value}
                  data-checked={opt.value === value || undefined}
                  onSelect={() => {
                    onChange(opt.value === value ? undefined : opt.value);
                    setOpen(false);
                  }}
                >
                  {opt.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
