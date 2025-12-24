import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { Profile } from './profil/profil.entity';
import { ProfileController } from './profil/profil.controller';
import { ProfileService } from './profil/profil.service';
import { ProfileType } from './profil/profil-type/profil-type.entity'; // Yeni Entity
import { ProfileTypeModule } from './profil/profil-type/profil-type.module'; // Yeni Modül

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'db.sqlite',
      
      entities: [Profile, ProfileType],
      synchronize: true, 
    }),
    
    TypeOrmModule.forFeature([Profile]), 

    ProfileTypeModule, 

    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads', 
    }),
  ],
  controllers: [ProfileController],
  providers: [ProfileService],
})
export class AppModule {}