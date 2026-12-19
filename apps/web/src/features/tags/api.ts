import {
  type ImageTagsResponse,
  imageTagsResponseSchema,
  type PutImageTagsRequest,
  type Tag,
  type TagListResponse,
  tagListResponseSchema,
  tagSchema,
  type TagSuggestionsResponse,
  tagSuggestionsResponseSchema,
} from '@orbita/contracts';
import { baseApi } from '../../shared/api/baseApi';

const tagUrl = (id: string) => `tags/${encodeURIComponent(id)}`;

const imageTagsUrl = (imageId: string) => `images/${encodeURIComponent(imageId)}/tags`;

const queries = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTags: build.query<TagListResponse, void>({
      query: () => 'tags',
      transformResponse: (response) => tagListResponseSchema.parse(response),
      providesTags: ['Tag'],
    }),
    getImageTags: build.query<ImageTagsResponse, string>({
      query: imageTagsUrl,
      transformResponse: (response) => imageTagsResponseSchema.parse(response),
      providesTags: ['Tag'],
    }),
  }),
});

const mutations = queries.injectEndpoints({
  endpoints: (build) => ({
    setImageTags: build.mutation<ImageTagsResponse, PutImageTagsRequest & { imageId: string }>({
      query: ({ imageId, tags }) => ({
        url: imageTagsUrl(imageId),
        method: 'PUT',
        body: { tags },
      }),
      transformResponse: (response) => imageTagsResponseSchema.parse(response),
      // On screen at once, so a second change made right after starts from the first.
      async onQueryStarted({ imageId, tags }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          queries.util.updateQueryData('getImageTags', imageId, (draft) => {
            draft.items = tags.map((tag) => ({
              ...tag,
              id: draft.items.find((item) => item.name === tag.name)?.id ?? tag.name,
            }));
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: ['Tag'],
    }),
    suggestTags: build.mutation<TagSuggestionsResponse, string>({
      query: (imageId) => ({ url: `${imageTagsUrl(imageId)}/suggestions`, method: 'POST' }),
      transformResponse: (response) => tagSuggestionsResponseSchema.parse(response),
    }),
    renameTag: build.mutation<Tag, { id: string; name: string }>({
      query: ({ id, name }) => ({ url: tagUrl(id), method: 'PATCH', body: { name } }),
      transformResponse: (response) => tagSchema.parse(response),
      invalidatesTags: ['Tag'],
    }),
    deleteTag: build.mutation<void, string>({
      query: (id) => ({ url: tagUrl(id), method: 'DELETE' }),
      invalidatesTags: ['Tag'],
    }),
  }),
});

export const { useGetTagsQuery, useGetImageTagsQuery } = queries;
export const {
  useSetImageTagsMutation,
  useSuggestTagsMutation,
  useRenameTagMutation,
  useDeleteTagMutation,
} = mutations;
