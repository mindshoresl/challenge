import { Document, renderToBuffer } from '@react-pdf/renderer';
import type { ExportDocument } from '../export-document.js';
import { Cover } from './Cover.js';
import { ImageSheet } from './ImageSheet.js';

/** The drawing stage: everything it needs comes in `data`. */
export function renderPdf(data: ExportDocument): Promise<Buffer> {
  return renderToBuffer(
    <Document title={data.name} language="es">
      <Cover data={data} />
      {data.sheets.map((sheet) => (
        <ImageSheet key={sheet.imageId} sheet={sheet} name={data.name} />
      ))}
    </Document>,
  );
}
