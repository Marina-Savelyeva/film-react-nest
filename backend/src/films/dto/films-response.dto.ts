import { Expose, Type } from 'class-transformer';
import { FilmDto } from './film.dto';

export class FilmsResponseDto {
  @Expose() total: number;

  @Expose()
  @Type(() => FilmDto)
  items: FilmDto[];
}
