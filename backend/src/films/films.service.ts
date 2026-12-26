import { Injectable, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { FilmRepository } from './repositories/film.repository';
import { FilmsResponseDto } from './dto/films-response.dto';
import { ScheduleResponseDto } from './dto/schedule-response.dto';
import { FilmDto } from './dto/film.dto';
import { ScheduleDto } from './dto/schedule.dto';

@Injectable()
export class FilmsService {
  constructor(private readonly filmRepository: FilmRepository) {}

  async findAll(): Promise<FilmsResponseDto> {
    const films = await this.filmRepository.findAll();
    const items = plainToInstance(FilmDto, films, {
      excludeExtraneousValues: true,
    });
    return plainToInstance(
      FilmsResponseDto,
      { total: items.length, items },
      { excludeExtraneousValues: true },
    );
  }

  async findSchedule(filmId: string): Promise<ScheduleResponseDto> {
    const film = await this.filmRepository.findById(filmId);
    if (!film || !film.schedule) {
      throw new NotFoundException(`Film with id ${filmId} not found`);
    }
    const items = plainToInstance(ScheduleDto, film.schedule, {
      excludeExtraneousValues: true,
    });
    return plainToInstance(
      ScheduleResponseDto,
      { total: items.length, items },
      { excludeExtraneousValues: true },
    );
  }
}
