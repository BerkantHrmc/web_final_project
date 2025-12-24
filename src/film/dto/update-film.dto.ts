import { IsInt, IsOptional, IsString, IsUrl, Max, Min } from 'class-validator';

export class UpdateFilmDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsInt()
  @Min(1888)
  @Max(2100)
  year?: number;

  @IsOptional()
  @IsUrl({ require_tld: false })
  posterUrl?: string;
}

