import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profile } from '../profil/profil.entity';
import { CreateFilmDto } from './dto/create-film.dto';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { Film } from './film.entity';
import { Rating } from './rating.entity';

@Injectable()
export class FilmService {
  constructor(
    @InjectRepository(Film)
    private readonly filmRepository: Repository<Film>,
    @InjectRepository(Rating)
    private readonly ratingRepository: Repository<Rating>,
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
  ) {}

  findAll() {
    return this.filmRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: number, includeRatings = false) {
    const film = await this.filmRepository.findOne({
      where: { id },
      relations: includeRatings ? ['ratings'] : [],
    });

    if (!film) {
      throw new NotFoundException('Film bulunamadı');
    }
    if (includeRatings && Array.isArray(film.ratings)) {
      film.ratings.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
    }
    return film;
  }

  async create(dto: CreateFilmDto) {
    const film = this.filmRepository.create({
      title: dto.title,
      description: dto.description ?? null,
      year: dto.year ?? null,
      posterUrl: dto.posterUrl ?? null,
    });
    return this.filmRepository.save(film);
  }

  async update(id: number, dto: UpdateFilmDto) {
    const film = await this.findOne(id);
    Object.assign(film, {
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.description !== undefined
        ? { description: dto.description }
        : {}),
      ...(dto.year !== undefined ? { year: dto.year } : {}),
      ...(dto.posterUrl !== undefined ? { posterUrl: dto.posterUrl } : {}),
    });
    return this.filmRepository.save(film);
  }

  async remove(id: number) {
    const film = await this.findOne(id);
    return this.filmRepository.remove(film);
  }

  async listRatings(filmId: number, profileId?: number) {
    await this.findOne(filmId);
    const where = profileId ? { filmId, profileId } : { filmId };
    return this.ratingRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });
  }

  async addRating(filmId: number, dto: CreateRatingDto) {
    await this.findOne(filmId);

    const profileExists = await this.profileRepository.exist({
      where: { id: dto.profileId },
    });
    if (!profileExists) {
      throw new BadRequestException('Kullanıcı (profileId) bulunamadı');
    }

    const existing = await this.ratingRepository.findOne({
      where: { filmId, profileId: dto.profileId },
    });
    if (existing) {
      throw new BadRequestException('Bu kullanıcı bu filme zaten oy vermiş');
    }

    const rating = this.ratingRepository.create({
      filmId,
      profileId: dto.profileId,
      value: dto.value,
      comment: dto.comment ?? null,
    });
    const saved = await this.ratingRepository.save(rating);
    await this.recalculateFilmStats(filmId);
    return saved;
  }

  async updateRating(filmId: number, ratingId: number, dto: UpdateRatingDto) {
    await this.findOne(filmId);

    const rating = await this.ratingRepository.findOne({
      where: { id: ratingId, filmId },
    });
    if (!rating) {
      throw new NotFoundException('Oy bulunamadı');
    }

    Object.assign(rating, {
      ...(dto.value !== undefined ? { value: dto.value } : {}),
      ...(dto.comment !== undefined ? { comment: dto.comment } : {}),
    });
    const saved = await this.ratingRepository.save(rating);
    await this.recalculateFilmStats(filmId);
    return saved;
  }

  async removeRating(filmId: number, ratingId: number) {
    await this.findOne(filmId);

    const rating = await this.ratingRepository.findOne({
      where: { id: ratingId, filmId },
    });
    if (!rating) {
      throw new NotFoundException('Oy bulunamadı');
    }

    const removed = await this.ratingRepository.remove(rating);
    await this.recalculateFilmStats(filmId);
    return removed;
  }

  private async recalculateFilmStats(filmId: number) {
    const raw = await this.ratingRepository
      .createQueryBuilder('r')
      .select('COUNT(*)', 'count')
      .addSelect('AVG(r.value)', 'avg')
      .where('r.filmId = :filmId', { filmId })
      .getRawOne<{ count: string; avg: string | null }>();

    const count = Number(raw?.count ?? 0);
    const avg = raw?.avg ? Number(raw.avg) : 0;
    const roundedAvg = Math.round(avg * 100) / 100;

    await this.filmRepository.update(
      { id: filmId },
      { ratingsCount: count, averageRating: roundedAvg },
    );
  }
}
