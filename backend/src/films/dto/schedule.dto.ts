import { Expose } from 'class-transformer';

export class ScheduleDto {
  @Expose() id: string;
  @Expose() daytime: string;
  @Expose() hall: string;
  @Expose() rows: number;
  @Expose() seats: number;
  @Expose() price: number;
  @Expose() taken: string[];
}
