import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Profile } from '../profil/profil.entity';
import { CreateFilmDto } from './dto/create-film.dto';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { FilmService } from './film.service';

type AuthedRequest = Request & { user: Profile };

@Controller('films')
export class FilmController {
  constructor(private readonly filmService: FilmService) {}

  @Get()
  findAll() {
    return this.filmService.findAll();
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Query('includeRatings') includeRatings?: string,
  ) {
    const include =
      includeRatings === 'true' ||
      includeRatings === '1' ||
      includeRatings === 'yes';
    return this.filmService.findOne(id, include);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Yönetici')
  create(@Body() dto: CreateFilmDto) {
    return this.filmService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Yönetici')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateFilmDto) {
    return this.filmService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Yönetici')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.filmService.remove(id);
  }

  @Get(':filmId/ratings')
  listRatings(
    @Param('filmId', ParseIntPipe) filmId: number,
    @Query('profileId') profileId?: string,
  ) {
    const parsedProfileId = profileId ? Number(profileId) : undefined;
    if (profileId && Number.isNaN(parsedProfileId)) {
      throw new BadRequestException('profileId number olmalı');
    }
    return this.filmService.listRatings(filmId, parsedProfileId);
  }

  @Post(':filmId/ratings')
  @UseGuards(JwtAuthGuard)
  addRating(
    @Param('filmId', ParseIntPipe) filmId: number,
    @Body() dto: CreateRatingDto,
    @Req() req: AuthedRequest,
  ) {
    return this.filmService.addRating(filmId, req.user.id, dto);
  }

  @Patch(':filmId/ratings/:ratingId')
  @UseGuards(JwtAuthGuard)
  updateRating(
    @Param('filmId', ParseIntPipe) filmId: number,
    @Param('ratingId', ParseIntPipe) ratingId: number,
    @Body() dto: UpdateRatingDto,
    @Req() req: AuthedRequest,
  ) {
    const isAdmin = req.user.profileType?.name === 'Yönetici';
    return this.filmService.updateRating(
      filmId,
      ratingId,
      req.user.id,
      isAdmin,
      dto,
    );
  }

  @Delete(':filmId/ratings/:ratingId')
  @UseGuards(JwtAuthGuard)
  removeRating(
    @Param('filmId', ParseIntPipe) filmId: number,
    @Param('ratingId', ParseIntPipe) ratingId: number,
    @Req() req: AuthedRequest,
  ) {
    const isAdmin = req.user.profileType?.name === 'Yönetici';
    return this.filmService.removeRating(
      filmId,
      ratingId,
      req.user.id,
      isAdmin,
    );
  }
}
