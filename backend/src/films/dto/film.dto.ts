import { Expose, Transform } from 'class-transformer';

export class FilmDto {
  @Expose() id: string;
  @Expose() rating?: number;
  @Expose() director?: string;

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
  tags?: string[];

  @Expose() title?: string;
  @Expose() about?: string;
  @Expose() description?: string;
  @Expose() image?: string;
  @Expose() cover?: string;
}
