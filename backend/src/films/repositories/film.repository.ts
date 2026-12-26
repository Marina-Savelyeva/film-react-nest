import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Film, FilmDocument } from '../schemas/film.schema';

@Injectable()
export class FilmRepository {
  constructor(
    @InjectModel(Film.name) private filmModel: Model<FilmDocument>,
  ) {}

  async findAll(): Promise<Film[]> {
    return this.filmModel.find().lean().exec();
  }

  async findById(id: string): Promise<Film | null> {
    return this.filmModel.findOne({ id }).lean().exec();
  }

  async findSchedule(filmId: string, sessionId: string) {
    const film = await this.filmModel
      .findOne({ id: filmId, 'schedule.id': sessionId })
      .lean()
      .exec();
    return film?.schedule?.find((s) => s.id === sessionId) ?? null;
  }

  async reserveSeats(
    filmId: string,
    sessionId: string,
    seatKeys: string[],
  ): Promise<boolean> {
    const result = await this.filmModel.updateOne(
      {
        id: filmId,
        'schedule.id': sessionId,
        'schedule.taken': { $nin: seatKeys },
      },
      {
        $addToSet: { 'schedule.$.taken': { $each: seatKeys } },
      },
    );
    return result.modifiedCount > 0;
  }
}
