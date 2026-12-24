import { TicketDto } from './ticket.dto';

export class OrderRequestDto {
  email: string;
  phone: string;
  tickets: TicketDto[];
}
