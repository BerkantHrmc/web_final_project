import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Rating } from './rating.entity';

@Entity()
export class Film {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @Column({ type: 'int', nullable: true })
  year?: number | null;

  @Column({ type: 'text', nullable: true })
  posterUrl?: string | null;

  // Denormalized stats for fast listing
  @Column({ type: 'int', default: 0 })
  ratingsCount: number;

  @Column({ type: 'real', default: 0 })
  averageRating: number;

  @OneToMany(() => Rating, (rating) => rating.film)
  ratings: Rating[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
