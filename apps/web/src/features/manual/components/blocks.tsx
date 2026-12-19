import type { ReactNode } from 'react';
import { LinkButton } from '../../../shared/ui/Button';

/** Pieces the chapters are written with, so all of them look the same. */

export function P({ children }: { children: ReactNode }) {
  return <p className="text-o-muted max-w-[72ch] leading-relaxed">{children}</p>;
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="text-o-muted marker:text-o-accent max-w-[72ch] list-disc space-y-2 pl-5 leading-relaxed">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

/** Actions the reader does in order. */
export function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="text-o-muted flex max-w-[72ch] flex-col gap-3 leading-relaxed">
      {items.map((item, index) => (
        <li key={index} className="flex gap-3">
          {/* The list already numbers the steps for screen readers. */}
          <span
            aria-hidden="true"
            className="border-o-field bg-o-surface text-o-accent-strong flex size-7 shrink-0 items-center justify-center rounded-full border text-sm font-semibold"
          >
            {index + 1}
          </span>
          <span className="pt-0.5">{item}</span>
        </li>
      ))}
    </ol>
  );
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    // Focusable, so a wide table can also be scrolled with the keyboard.
    <div
      role="group"
      aria-label={`Tabla: ${head.join(', ')}`}
      tabIndex={0}
      className="rounded-panel border-o-line bg-o-surface/40 max-w-4xl overflow-x-auto border"
    >
      <table className="w-full min-w-96 text-left text-sm">
        <thead className="bg-o-surface">
          <tr>
            {head.map((title) => (
              <th key={title} scope="col" className="px-4 py-3 font-semibold">
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-o-line border-t align-top">
              {row.map((cell, column) => (
                <td key={column} className="text-o-muted px-4 py-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-card border-o-accent bg-o-surface max-w-[72ch] border-l-4 p-5">
      <p className="font-semibold">{title}</p>
      <div className="text-o-muted mt-1 leading-relaxed">{children}</div>
    </div>
  );
}

/** Buttons that take the reader to the screen being explained. */
export function TryIt({ links }: { links: [label: string, to: string][] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {links.map(([label, to]) => (
        <LinkButton key={to} to={to} variant="secondary">
          {label}
        </LinkButton>
      ))}
    </div>
  );
}
