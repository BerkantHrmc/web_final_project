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
} from '@nestjs/common';
import { CreateFilmDto } from './dto/create-film.dto';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { FilmService } from './film.service';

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
  create(@Body() dto: CreateFilmDto) {
    return this.filmService.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateFilmDto) {
    return this.filmService.update(id, dto);
  }

  @Delete(':id')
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
  addRating(
    @Param('filmId', ParseIntPipe) filmId: number,
    @Body() dto: CreateRatingDto,
  ) {
    return this.filmService.addRating(filmId, dto);
  }

  @Patch(':filmId/ratings/:ratingId')
  updateRating(
    @Param('filmId', ParseIntPipe) filmId: number,
    @Param('ratingId', ParseIntPipe) ratingId: number,
    @Body() dto: UpdateRatingDto,
  ) {
    return this.filmService.updateRating(filmId, ratingId, dto);
  }

  @Delete(':filmId/ratings/:ratingId')
  removeRating(
    @Param('filmId', ParseIntPipe) filmId: number,
    @Param('ratingId', ParseIntPipe) ratingId: number,
  ) {
    return this.filmService.removeRating(filmId, ratingId);
  }
}

