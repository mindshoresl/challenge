import {
  type CollectionDetail,
  collectionDetailSchema,
  type CollectionListResponse,
  collectionListResponseSchema,
  type CollectionSummary,
  collectionSummarySchema,
  type CreateCollectionRequest,
  type UpdateCollectionItemRequest,
} from '@orbita/contracts';
import { baseApi } from '../../shared/api/baseApi';
import { type CachePatch, patchImageMembership } from '../../shared/api/imageMembership';

const LIST = { type: 'Collection' as const, id: 'LIST' };
const one = (id: string) => ({ type: 'Collection' as const, id });

interface CollectionRef {
  id: string;
  /** The images must have all of them. Empty shows the whole collection. */
  tagIds: string[];
}

/** Changing the items patches the unfiltered answer: a filtered one is just read again. */
const whole = (id: string): CollectionRef => ({ id, tagIds: [] });

interface ItemRef {
  collectionId: string;
  imageId: string;
}

const collectionUrl = (id: string) => `collections/${encodeURIComponent(id)}`;

const itemUrl = ({ collectionId, imageId }: ItemRef) =>
  `${collectionUrl(collectionId)}/items/${encodeURIComponent(imageId)}`;

/** Queries go apart, so the mutations below can patch their cache. */
const queries = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getCollections: build.query<CollectionListResponse, void>({
      query: () => 'collections',
      transformResponse: (response) => collectionListResponseSchema.parse(response),
      providesTags: [LIST],
    }),
    getCollection: build.query<CollectionDetail, CollectionRef>({
      query: ({ id, tagIds }) => ({
        url: collectionUrl(id),
        params: new URLSearchParams(tagIds.map((tagId) => ['tag', tagId])),
      }),
      transformResponse: (response) => collectionDetailSchema.parse(response),
      providesTags: (_result, _error, { id, tagIds }) =>
        tagIds.length > 0 ? [one(id), 'Tag'] : [one(id)],
    }),
  }),
});

const patchCount = (collectionId: string, change: number) =>
  queries.util.updateQueryData('getCollections', undefined, (list) => {
    const collection = list.items.find((item) => item.id === collectionId);
    if (collection) collection.imageCount += change;
  });

async function revertOnFailure(request: PromiseLike<unknown>, patches: CachePatch[]) {
  try {
    await request;
  } catch {
    patches.forEach((patch) => patch.undo());
  }
}

const mutations = queries.injectEndpoints({
  endpoints: (build) => ({
    createCollection: build.mutation<CollectionSummary, CreateCollectionRequest>({
      query: (body) => ({ url: 'collections', method: 'POST', body }),
      transformResponse: (response) => collectionSummarySchema.parse(response),
      // Added by hand, so it is on screen before the list is read again.
      async onQueryStarted(_body, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            queries.util.updateQueryData('getCollections', undefined, (list) => {
              list.items.unshift(data);
              list.total += 1;
            }),
          );
        } catch {
          // The form shows the error through the mutation itself.
        }
      },
      invalidatesTags: [LIST],
    }),
    updateCollection: build.mutation<
      CollectionSummary,
      { id: string; body: CreateCollectionRequest }
    >({
      query: ({ id, body }) => ({ url: collectionUrl(id), method: 'PATCH', body }),
      transformResponse: (response) => collectionSummarySchema.parse(response),
      invalidatesTags: (_result, _error, { id }) => [LIST, one(id)],
    }),
    deleteCollection: build.mutation<void, string>({
      query: (id) => ({ url: collectionUrl(id), method: 'DELETE' }),
      invalidatesTags: [LIST, 'Image'],
    }),
    addCollectionItem: build.mutation<void, ItemRef>({
      query: ({ collectionId, imageId }) => ({
        url: `${collectionUrl(collectionId)}/items`,
        method: 'POST',
        body: { imageId },
      }),
      async onQueryStarted({ collectionId, imageId }, api) {
        await revertOnFailure(api.queryFulfilled, [
          ...patchImageMembership(api.dispatch, api.getState(), imageId, collectionId, true),
          api.dispatch(patchCount(collectionId, 1)),
        ]);
      },
      invalidatesTags: (_result, _error, { collectionId }) => [LIST, one(collectionId)],
    }),
    removeCollectionItem: build.mutation<void, ItemRef>({
      query: (item) => ({ url: itemUrl(item), method: 'DELETE' }),
      async onQueryStarted({ collectionId, imageId }, api) {
        await revertOnFailure(api.queryFulfilled, [
          ...patchImageMembership(api.dispatch, api.getState(), imageId, collectionId, false),
          api.dispatch(patchCount(collectionId, -1)),
          api.dispatch(
            queries.util.updateQueryData('getCollection', whole(collectionId), (draft) => {
              draft.items = draft.items.filter((item) => item.image.id !== imageId);
              draft.imageCount = draft.items.length;
            }),
          ),
        ]);
      },
      invalidatesTags: (_result, _error, { collectionId }) => [LIST, one(collectionId)],
    }),
    updateCollectionItem: build.mutation<void, ItemRef & UpdateCollectionItemRequest>({
      query: ({ note, position, ...item }) => ({
        url: itemUrl(item),
        method: 'PATCH',
        body: { note, position },
      }),
      async onQueryStarted({ collectionId, imageId, note, position }, api) {
        const patch = api.dispatch(
          queries.util.updateQueryData('getCollection', whole(collectionId), (draft) => {
            const index = draft.items.findIndex((item) => item.image.id === imageId);
            const item = draft.items[index];
            if (!item) return;

            if (note !== undefined) item.note = note;
            if (position !== undefined) {
              draft.items.splice(index, 1);
              draft.items.splice(position, 0, item);
              draft.items.forEach((entry, place) => (entry.position = place));
            }
          }),
        );
        await revertOnFailure(api.queryFulfilled, [patch]);
      },
      invalidatesTags: (_result, _error, { collectionId }) => [LIST, one(collectionId)],
    }),
  }),
});

export const { useGetCollectionsQuery, useGetCollectionQuery } = queries;
export const {
  useCreateCollectionMutation,
  useUpdateCollectionMutation,
  useDeleteCollectionMutation,
  useAddCollectionItemMutation,
  useRemoveCollectionItemMutation,
  useUpdateCollectionItemMutation,
} = mutations;
