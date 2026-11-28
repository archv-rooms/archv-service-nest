import {
  BadRequestException,
  Controller,
  HttpCode,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminGuard } from '../auth/guards/admin.guard';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { multerOptions } from '../common/multer-options';

@Controller('api/upload')
@UseGuards(AdminGuard)
export class UploadController {
  constructor(private readonly cloudinary: CloudinaryService) {}

  @Post()
  @HttpCode(200)
  @UseInterceptors(FileInterceptor('file', multerOptions))
  async upload(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Nenhum arquivo enviado.');
    }

    const resourceType = file.mimetype.startsWith('video/') ? 'video' : 'image';
    const result = await this.cloudinary.uploadFromBuffer(file.buffer, 'archv-rooms', resourceType);

    return { url: result.secure_url };
  }
}
