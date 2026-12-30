import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import {
  createFileMetadata,
  deleteFileMetadata,
  downloadOwnedFile,
  getOwnedFileSignedUrl,
  listFiles,
  uploadFile,
} from '../services/fileService.ts';
import {
  buildContentDisposition,
  checkStorageReadiness,
  getStorageConfigStatus,
} from '../services/gcsStorageService.ts';
import { badRequest } from '../utils/errors.ts';
import { uploadFileFieldsSchema } from '../validators/files.ts';

export async function status(_req: Request, res: Response): Promise<void> {
  await checkStorageReadiness();
  res.status(200).json({ storage: getStorageConfigStatus() });
}

export async function list(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const query = (res.locals['query'] ?? {}) as { projectId?: number; limit?: number };
  const files = await listFiles(ownerId, {
    projectId: query.projectId,
    limit: query.limit ?? 50,
  });
  res.status(200).json({ files });
}

export async function create(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const file = await createFileMetadata(ownerId, req.body);
  res.status(201).json({ file });
}

export async function upload(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const uploaded = req.file;
  if (!uploaded) {
    throw badRequest('Please attach a file using the "file" field.');
  }

  const parsedFields = uploadFileFieldsSchema.safeParse(req.body ?? {});
  if (!parsedFields.success) {
    throw badRequest('Invalid file upload fields.', parsedFields.error.flatten());
  }

  const file = await uploadFile({
    ownerId,
    projectId: parsedFields.data.projectId ?? null,
    originalName: uploaded.originalname,
    mimeType: uploaded.mimetype,
    buffer: uploaded.buffer,
    visibility: parsedFields.data.visibility,
  });

  res.status(201).json({ file });
}

export async function download(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const id = Number(req.params['id']);
  const { file, buffer } = await downloadOwnedFile(id, ownerId);

  res.setHeader('Content-Type', file.mimeType);
  res.setHeader('Content-Disposition', buildContentDisposition(file.originalName));
  res.setHeader('Content-Length', String(buffer.byteLength));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');
  res.status(200).send(buffer);
}

export async function signedUrl(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const id = Number(req.params['id']);
  const result = await getOwnedFileSignedUrl(id, ownerId);
  res.status(200).json(result);
}

export async function remove(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const id = Number(req.params['id']);
  await deleteFileMetadata(id, ownerId);
  res.status(204).end();
}
