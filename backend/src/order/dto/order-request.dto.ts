import { Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsString,
  ValidateNested,
  ArrayNotEmpty,
} from 'class-validator';
import { TicketDto } from './ticket.dto';

export class OrderRequestDto {
  @IsEmail() email: string;

  @IsString() phone: string;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => TicketDto)
  tickets: TicketDto[];
}
