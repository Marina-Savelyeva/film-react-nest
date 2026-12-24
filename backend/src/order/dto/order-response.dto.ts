import { TicketDto } from './ticket.dto';

export class OrderResponseTicketDto extends TicketDto {
  id: string;
}

export class OrderResponseDto {
  total: number;
  items: OrderResponseTicketDto[];
}
