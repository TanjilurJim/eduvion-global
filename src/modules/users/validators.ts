import { z } from "zod";

const slugPattern = /^[a-z][a-z0-9_]*$/;
const permissionKeyPattern = /^[a-z][a-z0-9_-]*(\.[a-z][a-z0-9_-]*)+$/;
const modulePattern = /^[a-z][a-z0-9_-]*$/;

// Normalize UUIDs before comparing route IDs with the signed-in user's PostgreSQL ID.
export const uuidSchema = z.string().uuid("Invalid identifier.").toLowerCase();

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128, "Password must be 128 characters or fewer.");

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(160),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .max(255),
  password: passwordSchema,
  isActive: z.boolean().optional().default(true),
  roleIds: z.array(uuidSchema).optional().default([]),
});

// Only personal details or a verified password change belong in self-service requests.
export const accountSchema = z.union([
  createUserSchema
    .pick({ name: true, email: true })
    .extend({
      currentPassword: z.string().min(1).max(128),
    })
    .strict(),
  z
    .strictObject({
      currentPassword: z.string().min(1).max(128),
      newPassword: passwordSchema,
      confirmPassword: passwordSchema,
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: "Passwords do not match.",
    })
    .refine((data) => data.newPassword !== data.currentPassword, {
      message: "Choose a different password.",
    }),
]);

export type AccountInput = z.infer<typeof accountSchema>;

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(2).max(160).optional(),
    email: z.string().trim().toLowerCase().email().max(255).optional(),
    password: passwordSchema.optional(),
    isActive: z.boolean().optional(),
    roleIds: z.array(uuidSchema).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

export const createRoleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Role name must be at least 2 characters.")
    .max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(100)
    .regex(
      slugPattern,
      "Slug must start with a letter and use lowercase letters, numbers, or underscores.",
    ),
  description: z.string().trim().max(255).optional().default(""),
  permissionIds: z.array(uuidSchema).optional().default([]),
});

export const updateRoleSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().max(255).optional(),
    permissionIds: z.array(uuidSchema).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

export const createPermissionSchema = z.object({
  key: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(120)
    .regex(
      permissionKeyPattern,
      "Permission key must look like 'module.action' (lowercase letters, numbers, dashes, underscores).",
    ),
  module: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(80)
    .regex(
      modulePattern,
      "Module must be lowercase letters, numbers, dashes, or underscores.",
    ),
  description: z.string().trim().max(255).optional().default(""),
});

export const updatePermissionSchema = z
  .object({
    module: z
      .string()
      .trim()
      .toLowerCase()
      .min(2)
      .max(80)
      .regex(modulePattern)
      .optional(),
    description: z.string().trim().max(255).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });
