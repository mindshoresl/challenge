'use client';

import { useState } from 'react';
import { EyeOffIcon, EyeIcon, CheckIcon, XIcon } from 'lucide-react';
import { InputGroup, InputGroupAddon, InputGroupInput } from './input-group';
import { Button } from './button';
import { cn } from '../lib/utils';

const requirements = [
  { regex: /.{12,}/, text: 'Al menos 12 caracteres' },
  { regex: /[a-z]/, text: 'Al menos 1 letra minúscula' },
  { regex: /[A-Z]/, text: 'Al menos 1 letra mayúscula' },
  { regex: /[0-9]/, text: 'Al menos 1 número' },
  {
    regex: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/,
    text: 'Al menos 1 carácter especial',
  },
];

export function InputPassword({
  showStrength = false,
  className,
  ...props
}: React.ComponentProps<typeof InputGroupInput> & { showStrength?: boolean }) {
  const [isVisible, setIsVisible] = useState(false);

  const passwordValue = (props.value as string) || '';

  const strength = requirements.map((req) => ({
    met: req.regex.test(passwordValue),
    text: req.text,
  }));

  const strengthScore = strength.filter((req) => req.met).length;

  const getColor = (score: number) => {
    if (score === 0) return 'bg-border';
    if (score <= 1) return 'bg-destructive';
    if (score <= 2) return 'bg-orange-500';
    if (score <= 3) return 'bg-amber-500';
    if (score === 4) return 'bg-yellow-400';
    return 'bg-green-500';
  };

  const getText = (score: number) => {
    if (score === 0) return 'Ingresa una contraseña';
    if (score <= 2) return 'Contraseña débil';
    if (score <= 3) return 'Contraseña media';
    if (score === 4) return 'Contraseña fuerte';
    return 'Contraseña muy fuerte';
  };

  return (
    <>
      <InputGroup className={cn(showStrength && 'mb-3', className)}>
        <InputGroupInput type={isVisible ? 'text' : 'password'} autoComplete="off" {...props} />
        <InputGroupAddon align="inline-end">
          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={() => setIsVisible((v) => !v)}
            className="text-muted-foreground hover:bg-transparent"
          >
            {isVisible ? <EyeOffIcon /> : <EyeIcon />}
            <span className="sr-only">
              {isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            </span>
          </Button>
        </InputGroupAddon>
      </InputGroup>
      {showStrength && (
        <>
          <div className="mb-4 flex h-1 w-full gap-1">
            {Array.from({ length: 5 }).map((_, index) => (
              <span
                key={index}
                className={cn(
                  'h-full flex-1 rounded-full transition-all duration-500 ease-out',
                  index < strengthScore ? getColor(strengthScore) : 'bg-border',
                )}
              />
            ))}
          </div>
          <p className="mb-4 text-sm font-medium text-foreground">
            {getText(strengthScore)}. Debe contener:
          </p>
          <ul className="mb-4 space-y-1.5">
            {strength.map((req, index) => (
              <li key={index} className="flex items-center gap-2">
                {req.met ? (
                  <CheckIcon className="size-4 text-green-600 dark:text-green-400" />
                ) : (
                  <XIcon className="size-4 text-muted-foreground" />
                )}
                <span
                  className={cn(
                    'text-xs',
                    req.met ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground',
                  )}
                >
                  {req.text}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
