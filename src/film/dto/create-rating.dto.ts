import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateRatingDto {
  @IsInt()
  profileId: number;

  @IsInt()
  @Min(1)
  @Max(10)
  value: number;

  @IsOptional()
  @IsString()
  comment?: string;
}

