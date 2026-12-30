import { Router, type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import * as fileController from '../controllers/fileController.ts';
import { authenticate } from '../middleware/auth.ts';
import { fileGeneralRateLimit, fileUploadRateLimit } from '../middleware/rateLimit.ts';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';
import { AppError, badRequest } from '../utils/errors.ts';
import { idParamSchema } from '../validators/common.ts';
import {
  createFileMetadataSchema,
  listFilesQuerySchema,
  MAX_FILE_SIZE_BYTES,
} from '../validators/files.ts';

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});

function handleSingleFileUpload(req: Request, res: Response, next: NextFunction): void {
  uploadMiddleware.single('file')(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        next(new AppError(413, 'PAYLOAD_TOO_LARGE', 'File exceeds the 25 MB maximum upload size.'));
        return;
      }
      next(badRequest('Invalid file upload request.'));
      return;
    }
    next(err);
  });
}

export const fileRouter = Router();

fileRouter.use(...authenticate, fileGeneralRateLimit);
fileRouter.get('/status', asyncHandler(fileController.status));
fileRouter.get('/', validateQuery(listFilesQuerySchema), asyncHandler(fileController.list));
fileRouter.post(
  '/',
  fileUploadRateLimit,
  validateBody(createFileMetadataSchema),
  asyncHandler(fileController.create),
);
fileRouter.post(
  '/upload',
  fileUploadRateLimit,
  handleSingleFileUpload,
  asyncHandler(fileController.upload),
);
fileRouter.get(
  '/:id/download',
  validateParams(idParamSchema),
  asyncHandler(fileController.download),
);
fileRouter.get(
  '/:id/signed-url',
  validateParams(idParamSchema),
  asyncHandler(fileController.signedUrl),
);
fileRouter.delete('/:id', validateParams(idParamSchema), asyncHandler(fileController.remove));
