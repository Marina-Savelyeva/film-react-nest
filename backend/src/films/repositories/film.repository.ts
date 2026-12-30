import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Film } from '../entities/film.entity';
import { Schedule } from '../entities/schedule.entity';

@Injectable()
export class FilmRepository {
  constructor(
    @InjectRepository(Film)
    private filmRepo: Repository<Film>,
    @InjectRepository(Schedule)
    private scheduleRepo: Repository<Schedule>,
    private dataSource: DataSource,
  ) {}

  async findAll(): Promise<Film[]> {
    const films = await this.filmRepo.find({
      order: { title: 'ASC' },
    });
    return films.map((film) => ({
      ...film,
      tags: this.parseArray(film.tags) as unknown as string[],
    }));
  }

  async findById(id: string): Promise<Film | null> {
    const film = await this.filmRepo.findOne({
      where: { id },
      relations: { schedule: true },
    });
    if (!film) return null;

    const schedule = (film.schedule ?? [])
      .slice()
      .sort(
        (a, b) => new Date(a.daytime).getTime() - new Date(b.daytime).getTime(),
      )
      .map((s) => ({
        ...s,
        taken: this.parseArray(s.taken) as unknown as string[],
      }));

    return {
      ...film,
      tags: this.parseArray(film.tags) as unknown as string[],
      schedule,
    };
  }

  async findSchedule(
    filmId: string,
    sessionId: string,
  ): Promise<Schedule | null> {
    const schedule = await this.scheduleRepo.findOne({
      where: { id: sessionId, filmId },
    });
    if (!schedule) return null;
    return {
      ...schedule,
      taken: this.parseArray(schedule.taken) as unknown as string[],
    };
  }

  async reserveSeats(
    filmId: string,
    sessionId: string,
    seatKeys: string[],
  ): Promise<boolean> {
    return this.dataSource.transaction(async (manager) => {
      const schedule = await manager.findOne(Schedule, {
        where: { id: sessionId, filmId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!schedule) return false;

      const current = this.parseArray(schedule.taken);
      if (seatKeys.some((s) => current.includes(s))) return false;

      const updated = [...current, ...seatKeys];
      schedule.taken = this.serializeArray(updated) as unknown as string[];
      await manager.save(schedule);
      return true;
    });
  }

  private parseArray(value: string | string[] | null | undefined): string[] {
    if (!value) return [];
    if (Array.isArray(value)) {
      return value.map((s) => String(s).replace(/^"|"$/g, ''));
    }
    const str = String(value).trim();
    if (!str || str === '{}' || str === '[]') return [];
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) {
        return parsed.map((s) => String(s).replace(/^"|"$/g, ''));
      }
    } catch {
      // not JSON
    }
    if (str.startsWith('{') && str.endsWith('}')) {
      const inner = str.slice(1, -1);
      return inner
        ? inner.split(',').map((s) => s.trim().replace(/^"|"$/g, ''))
        : [];
    }
    return [str.replace(/^"|"$/g, '')];
  }

  private serializeArray(arr: string[]): string {
    return JSON.stringify(arr);
  }
}
