import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { CreateProfileDto } from './dto/create-profil.dto';
import { ProfileService } from './profil.service';
import type { Express } from 'express';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Profile } from './profil.entity';

type AuthedRequest = Request & { user: Profile };

@Controller('profiles')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Yönetici')
  findAll() {
    return this.profileService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Yönetici')
  findOne(@Param('id') id: string) {
    return this.profileService.findOne(parseInt(id));
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Yönetici')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          callback(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
      }),
    }),
  )
  create(
    @Body(new ValidationPipe({ transform: true }))
    createProfileDto: CreateProfileDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new Error('Fotoğraf yüklemek zorunludur.');
    }

    const photoUrl = `http://localhost:3000/uploads/${file.filename}`;

    return this.profileService.create(createProfileDto, photoUrl);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          callback(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
      }),
    }),
  )
  update(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
    @UploadedFile() file?: Express.Multer.File,
    @Req() req?: AuthedRequest,
  ) {
    const user = req?.user;
    const isAdmin = user?.profileType?.name === 'Yönetici';
    const targetId = parseInt(id);
    if (!user) throw new ForbiddenException('Giriş gerekli');
    if (!isAdmin && user.id !== targetId) {
      throw new ForbiddenException('Yetkisiz');
    }
    const photoUrl = file
      ? `http://localhost:3000/uploads/${file.filename}`
      : undefined;
    return this.profileService.update(targetId, body, photoUrl);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string, @Req() req: AuthedRequest) {
    const user = req.user;
    const isAdmin = user.profileType?.name === 'Yönetici';
    const targetId = parseInt(id);
    if (!isAdmin && user.id !== targetId) {
      throw new ForbiddenException('Yetkisiz');
    }
    return this.profileService.remove(targetId);
  }
}
