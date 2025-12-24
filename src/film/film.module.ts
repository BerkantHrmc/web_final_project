import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Profile } from '../profil/profil.entity';
import { Genre } from '../genre/genre.entity';
import { FilmController } from './film.controller';
import { Film } from './film.entity';
import { FilmService } from './film.service';
import { Rating } from './rating.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Film, Rating, Profile, Genre])],
  controllers: [FilmController],
  providers: [FilmService],
})
export class FilmModule {}
