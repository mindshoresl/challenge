import { compose } from './stack';

/** Starts from an empty database: migrations and seed run again every time. */
export default function setup(): void {
  compose('down --volumes');
  compose('up --build --detach --wait');
}
