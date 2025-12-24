import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Profile } from './profil.entity';
import { CreateProfileDto } from './dto/create-profil.dto';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(Profile)
    private profileRepository: Repository<Profile>,
  ) {}

  findAll() {
    return this.profileRepository.find({ relations: ['profileType'] });
  }

  async findOne(id: number) {
    const profile = await this.profileRepository.findOne({
      where: { id },
      relations: ['profileType'],
    });
    if (!profile) {
      throw new NotFoundException('Kullanıcı bulunamadı');
    }
    return profile;
  }

  async create(createProfileDto: CreateProfileDto, photoUrl: string) {
    // Şifre kontrolü
    if (createProfileDto.password !== createProfileDto.confirmPassword) {
      throw new BadRequestException('Şifreler eşleşmiyor!');
    }

    // confirmPassword'u çıkar
    const { confirmPassword: _confirmPassword, ...profileData } =
      createProfileDto;
    void _confirmPassword;

    const passwordHash = await bcrypt.hash(profileData.password, 10);

    const newProfile = this.profileRepository.create({
      ...profileData,
      password: passwordHash,
      photo: photoUrl,
    });

    const saved = await this.profileRepository.save(newProfile);

    // İlişkiyle birlikte geri döndür
    return this.findOne(saved.id);
  }

  async update(id: number, attrs: Record<string, unknown>, photoUrl?: string) {
    const profile = await this.findOne(id);

    // Şifre kontrolü
    const password = typeof attrs.password === 'string' ? attrs.password : null;
    const confirmPassword =
      typeof attrs.confirmPassword === 'string' ? attrs.confirmPassword : null;
    if (password && confirmPassword && password !== confirmPassword) {
      throw new BadRequestException('Şifreler eşleşmiyor!');
    }

    const patch: Partial<Profile> = {};

    if (typeof attrs.username === 'string') {
      patch.username = attrs.username;
    }
    if (typeof attrs.email === 'string') {
      patch.email = attrs.email;
    }
    if (password) {
      patch.password = await bcrypt.hash(password, 10);
    }
    if (photoUrl) {
      patch.photo = photoUrl;
    }
    if (attrs.profileTypeId !== undefined) {
      const n = Number(attrs.profileTypeId);
      if (!Number.isNaN(n)) {
        patch.profileTypeId = n;
      }
    }

    Object.assign(profile, patch);
    await this.profileRepository.save(profile);

    // Güncellenmiş profili ilişkileriyle birlikte tekrar yükle
    return this.findOne(id);
  }

  async remove(id: number) {
    const profile = await this.findOne(id);
    return this.profileRepository.remove(profile);
  }
}
