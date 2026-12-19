import type { ExportQuery } from '@orbita/contracts';
import { baseApi } from '../../shared/api/baseApi';

export interface PdfFile {
  /** Object URL: the store cannot hold the file itself. */
  url: string;
  filename: string;
}

const exportApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // A mutation, so the file is never cached and each click asks for a new one.
    exportCollection: build.mutation<PdfFile, ExportQuery & { id: string }>({
      query: ({ id, ...params }) => ({
        url: `collections/${encodeURIComponent(id)}/export.pdf`,
        params,
        responseHandler: async (response) =>
          response.ok ? URL.createObjectURL(await response.blob()) : response.json(),
      }),
      transformResponse: (url: string, meta) => ({
        url,
        filename:
          /filename="([^"]+)"/.exec(
            meta?.response?.headers.get('content-disposition') ?? '',
          )?.[1] ?? 'coleccion.pdf',
      }),
    }),
  }),
});

export const { useExportCollectionMutation } = exportApi;
