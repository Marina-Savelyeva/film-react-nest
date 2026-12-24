import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Film, FilmDocument } from './schemas/film.schema';
import { FilmsResponseDto } from './dto/films-response.dto';
import { ScheduleResponseDto } from './dto/schedule-response.dto';

@Injectable()
export class FilmsService {
  constructor(@InjectModel(Film.name) private filmModel: Model<FilmDocument>) {}

  async findAll(): Promise<FilmsResponseDto> {
    const films = await this.filmModel.find().lean().exec();
    return {
      total: films.length,
      items: films.map((film) => ({
        id: film.id,
        rating: film.rating,
        director: film.director,
        tags: film.tags,
        title: film.title,
        about: film.about,
        description: film.description,
        image: film.image,
        cover: film.cover,
      })),
    };
  }

  async findSchedule(filmId: string): Promise<ScheduleResponseDto> {
    const film = await this.filmModel.findOne({ id: filmId }).lean().exec();

    if (!film || !film.schedule) {
      throw new NotFoundException(`Film with id ${filmId} not found`);
    }

    return {
      total: film.schedule.length,
      items: film.schedule,
    };
  }
}
