import { compose } from './stack';

export default function teardown(): void {
  compose('down --volumes');
}
