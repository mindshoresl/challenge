import { type ComponentProps, useState } from 'react';
import { EyeIcon, EyeOffIcon } from './icons';
import { Input } from './Input';

type PasswordInputProps = Omit<ComponentProps<typeof Input>, 'type' | 'trailing'>;

/** A password field that can be read back before sending it. */
export function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const Glyph = visible ? EyeOffIcon : EyeIcon;

  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          onClick={() => setVisible((current) => !current)}
          className="text-o-muted hover:text-o-ink flex size-11 items-center justify-center rounded-full"
        >
          <Glyph className="size-5" />
        </button>
      }
    />
  );
}
