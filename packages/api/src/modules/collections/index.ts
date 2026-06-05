import { Elysia, t } from "elysia";

import { authPlugin } from "../auth/plugin";
import {
  addItemBody,
  addTagBody,
  collectionItemModel,
  collectionItemParams,
  collectionModel,
  collectionParams,
  createCollectionBody,
  tagModel,
  updateCollectionBody,
} from "./model";
import {
  addCollectionItem,
  addTagToItem,
  createCollection,
  deleteCollection,
  deleteCollectionItem,
  listCollectionItems,
  listCollections,
  updateCollection,
} from "./repository";

export const collectionsModule = new Elysia({ prefix: "/api" })
  .use(authPlugin)
  .get("/collections", ({ user }) => listCollections(user.id), {
    authenticated: true,
    response: t.Array(collectionModel),
  })
  .post(
    "/collections",
    ({ body, set, user }) => {
      set.status = 201;
      return createCollection(user.id, body);
    },
    {
      authenticated: true,
      body: createCollectionBody,
      response: {
        201: collectionModel,
      },
    },
  )
  .patch(
    "/collections/:collectionId",
    ({ body, params, user }) => updateCollection(user.id, params.collectionId, body),
    {
      authenticated: true,
      body: updateCollectionBody,
      params: collectionParams,
      response: collectionModel,
    },
  )
  .delete(
    "/collections/:collectionId",
    async ({ params, set, user }) => {
      await deleteCollection(user.id, params.collectionId);
      set.status = 204;
    },
    {
      authenticated: true,
      params: collectionParams,
    },
  )
  .get(
    "/collections/:collectionId/items",
    ({ params, user }) => listCollectionItems(user.id, params.collectionId),
    {
      authenticated: true,
      params: collectionParams,
      response: t.Array(collectionItemModel),
    },
  )
  .post(
    "/collections/:collectionId/items",
    ({ body, params, set, user }) => {
      set.status = 201;
      return addCollectionItem(user.id, params.collectionId, body.image, body.ai_description);
    },
    {
      authenticated: true,
      body: addItemBody,
      params: collectionParams,
      response: {
        201: collectionItemModel,
      },
    },
  )
  .delete(
    "/collections/:collectionId/items/:itemId",
    async ({ params, set, user }) => {
      await deleteCollectionItem(user.id, params.collectionId, params.itemId);
      set.status = 204;
    },
    {
      authenticated: true,
      params: collectionItemParams,
    },
  )
  .post(
    "/collections/:collectionId/items/:itemId/tags",
    ({ body, params, set, user }) => {
      set.status = 201;
      return addTagToItem(user.id, params.collectionId, params.itemId, body.name);
    },
    {
      authenticated: true,
      body: addTagBody,
      params: collectionItemParams,
      response: {
        201: tagModel,
      },
    },
  );
