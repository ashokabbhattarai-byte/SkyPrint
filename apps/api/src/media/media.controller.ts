import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { IsOptional, IsString } from "class-validator";
import { AdminAuthGuard } from "../auth/admin-auth.guard";
import { MediaService } from "./media.service";

class DeleteMediaDto {
  @IsOptional()
  @IsString()
  url?: string;

  @IsOptional()
  @IsString()
  path?: string;
}

@Controller("media")
@UseGuards(AdminAuthGuard)
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Get("status")
  getStatus() {
    return this.media.getStatus();
  }

  @Post("upload")
  @UseInterceptors(
    FileInterceptor("file", {
      limits: { fileSize: 10 * 1024 * 1024 },
    })
  )
  uploadImage(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Query("folder") folder?: string
  ) {
    return this.media.uploadImage(file, folder);
  }

  @Delete()
  deleteMedia(@Body() body: DeleteMediaDto) {
    return this.media.deleteMedia(body.path || body.url || "");
  }
}
