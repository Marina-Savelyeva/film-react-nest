import { Expose, Type } from 'class-transformer';
import { ScheduleDto } from './schedule.dto';

export class ScheduleResponseDto {
  @Expose() total: number;

  @Expose()
  @Type(() => ScheduleDto)
  items: ScheduleDto[];
}
