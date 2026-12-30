import { z } from 'zod';

export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;

export const ALLOWED_MIME_SET = new Set<string>(ALLOWED_MIME_TYPES);

export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB cap

export const createFileMetadataSchema = z
  .object({
    projectId: z.number().int().positive().nullable().optional(),
    originalName: z
      .string()
      .trim()
      .min(1, 'File name is required.')
      .max(255)
      .refine((name) => !name.includes('..') && !name.includes('/') && !name.includes('\\'), {
        message: 'File name must not contain path separators.',
      }),
    mimeType: z.enum(ALLOWED_MIME_TYPES),
    sizeBytes: z.number().int().min(1).max(MAX_FILE_SIZE_BYTES),
    visibility: z.enum(['private', 'project']).optional(),
  })
  .strict();

export const uploadFileFieldsSchema = z
  .object({
    projectId: z.preprocess(
      (val) => (val === '' || val === null || val === undefined ? undefined : val),
      z.coerce.number().int().positive().optional(),
    ),
    visibility: z.enum(['private', 'project']).optional(),
  })
  .strict();

export const listFilesQuerySchema = z.object({
  projectId: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});
