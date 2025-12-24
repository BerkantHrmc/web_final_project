import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Film } from './film.entity';
import { Profile } from '../profil/profil.entity';

@Entity()
@Unique(['filmId', 'profileId'])
export class Rating {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Film, (film) => film.ratings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'filmId' })
  film: Film;

  @Column()
  filmId: number;

  @ManyToOne(() => Profile, { onDelete: 'CASCADE', eager: false })
  @JoinColumn({ name: 'profileId' })
  profile: Profile;

  @Column()
  profileId: number;

  // 1..10
  @Column({ type: 'int' })
  value: number;

  @Column({ type: 'text', nullable: true })
  comment?: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

