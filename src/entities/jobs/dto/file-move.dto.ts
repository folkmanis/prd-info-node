import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const UserFileMoveSchema = z.object({
  fileNames: z.string().array(),
});
export type UserFileMove = z.infer<typeof UserFileMoveSchema>;

export class UserFileMoveDto extends createZodDto(UserFileMoveSchema, {
  codec: true,
}) {}

const FtpFileCopySchema = z.object({
  files: z.string().array().array(),
});
export type FtpFileCopy = z.infer<typeof FtpFileCopySchema>;
export class FtpFileCopyDto extends createZodDto(FtpFileCopySchema, {
  codec: true,
}) {}
