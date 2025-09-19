import { z } from "zod";

export const createBaseSchema = z.object({
  name: z.string().min(2).max(255),
  location: z.string().min(2).max(255),
});

export const updateBaseSchema = z.object({
  name: z.string().min(2).max(255).optional(),
  location: z.string().min(2).max(255).optional(),
}).refine(obj => Object.keys(obj).length > 0, {
  message: "At least one field must be provided",
});

export const listBasesQuerySchema = z.object({
  q: z.string().optional(),               // search term (name/location)
  limit: z.coerce.number().int().min(1).max(100).default(25),
  offset: z.coerce.number().int().min(0).default(0),
  orderBy: z.enum(["name","location","createdAt"]).optional().default("name"),
  orderDir: z.enum(["asc","desc"]).optional().default("asc"),
});
export const baseIdParamSchema = z.object({ id: z.string().uuid() });


export type CreateBaseInput = z.infer<typeof createBaseSchema>;
export type UpdateBaseInput = z.infer<typeof updateBaseSchema>;
export type ListBasesQuery = z.infer<typeof listBasesQuerySchema>;
