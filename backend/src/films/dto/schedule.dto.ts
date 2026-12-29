import { Expose, Transform } from 'class-transformer';

export class ScheduleDto {
  @Expose() id: string;
  @Expose() daytime: string;
  @Expose() hall: number;
  @Expose() rows: number;
  @Expose() seats: number;
  @Expose() price: number;

  @Expose()
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value.map((s) => String(s).replace(/^"|"$/g, ''));
    }
    if (typeof value === 'string') {
      const str = value.trim();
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
    return [];
  })
  taken: string[];
}
