import { z } from "zod";
import * as m from "../paraglide/messages.js";

export const createLoginSchema = () =>
  z.object({
    email: z.email(m.validation_email()),
    password: z.string().min(8, m.validation_password_min()),
  });

export const createRegisterSchema = () =>
  createLoginSchema().extend({
    name: z.string().min(2, m.validation_name_min()).max(120),
  });

export const createSearchSchema = () =>
  z.object({
    q: z.string().max(120).optional(),
    date_from: z.string().optional(),
    date_to: z.string().optional(),
    rover: z.string().max(40).optional(),
    camera: z.string().max(40).optional(),
    mission: z.string().max(60).optional(),
  });

export const createCollectionSchema = () =>
  z.object({
    name: z.string().min(2, m.validation_collection_name_min()).max(120),
    description: z.string().max(500).optional(),
  });

export type LoginInput = z.infer<ReturnType<typeof createLoginSchema>>;
export type RegisterInput = z.infer<ReturnType<typeof createRegisterSchema>>;
export type SearchInput = z.infer<ReturnType<typeof createSearchSchema>>;
export type CollectionInput = z.infer<ReturnType<typeof createCollectionSchema>>;
