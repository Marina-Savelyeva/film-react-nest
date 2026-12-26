import { Expose, Type } from 'class-transformer';
import { TicketDto } from './ticket.dto';

export class OrderResponseTicketDto extends TicketDto {
  @Expose() id: string;
}

export class OrderResponseDto {
  @Expose() total: number;

  @Expose()
  @Type(() => OrderResponseTicketDto)
  items: OrderResponseTicketDto[];
}
