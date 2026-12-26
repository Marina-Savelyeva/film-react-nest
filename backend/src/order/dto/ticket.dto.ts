import { Expose } from 'class-transformer';
import {
  IsString,
  IsInt,
  IsPositive,
  IsISO8601,
} from 'class-validator';

export class TicketDto {
  @Expose() @IsString() film: string;
  @Expose() @IsString() session: string;
  @Expose() @IsISO8601() daytime: string;
  @Expose() @IsInt() @IsPositive() row: number;
  @Expose() @IsInt() @IsPositive() seat: number;
  @Expose() @IsInt() @IsPositive() price: number;
}
