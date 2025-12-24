import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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
    const { confirmPassword, ...profileData } = createProfileDto;
    
    const newProfile = this.profileRepository.create({
      ...profileData,
      photo: photoUrl,
    });

    const saved = await this.profileRepository.save(newProfile);
    
    // İlişkiyle birlikte geri döndür
    return this.findOne(saved.id);
  }

  async update(id: number, attrs: any, photoUrl?: string) {
    const profile = await this.findOne(id);

    // Şifre kontrolü
    if (attrs.password && attrs.confirmPassword) {
      if (attrs.password !== attrs.confirmPassword) {
        throw new BadRequestException('Şifreler eşleşmiyor!');
      }
    }

    // confirmPassword'u sil
    const { confirmPassword, ...updateData } = attrs;

    // Fotoğraf varsa ekle
    if (photoUrl) {
      updateData.photo = photoUrl;
    }

    // profileTypeId string olarak geliyorsa number'a çevir
    if (updateData.profileTypeId) {
      updateData.profileTypeId = Number(updateData.profileTypeId);
    }

    Object.assign(profile, updateData);
    await this.profileRepository.save(profile);
    
    // Güncellenmiş profili ilişkileriyle birlikte tekrar yükle
    return this.findOne(id);
  }

  async remove(id: number) {
    const profile = await this.findOne(id);
    return this.profileRepository.remove(profile);
  }
}