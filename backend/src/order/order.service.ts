import { Injectable, BadRequestException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { plainToInstance } from 'class-transformer';
import { FilmRepository } from '../films/repositories/film.repository';
import { OrderRequestDto } from './dto/order-request.dto';
import { OrderResponseDto } from './dto/order-response.dto';

@Injectable()
export class OrderService {
  constructor(private readonly filmRepository: FilmRepository) {}

  async createOrder(order: OrderRequestDto): Promise<OrderResponseDto> {
    const seen = new Set<string>();
    for (const ticket of order.tickets) {
      const key = `${ticket.film}|${ticket.session}|${ticket.row}:${ticket.seat}`;
      if (seen.has(key)) {
        throw new BadRequestException(
          `Duplicate seat ${ticket.row}:${ticket.seat} in request`,
        );
      }
      seen.add(key);
    }

    for (const ticket of order.tickets) {
      const schedule = await this.filmRepository.findSchedule(
        ticket.film,
        ticket.session,
      );
      if (!schedule) {
        throw new BadRequestException('Session not found');
      }
    }

    const grouped = new Map<
      string,
      { film: string; session: string; seats: string[] }
    >();
    for (const ticket of order.tickets) {
      const key = `${ticket.film}|${ticket.session}`;
      if (!grouped.has(key)) {
        grouped.set(key, {
          film: ticket.film,
          session: ticket.session,
          seats: [],
        });
      }
      grouped.get(key)!.seats.push(`${ticket.row}:${ticket.seat}`);
    }

    for (const { film, session, seats } of grouped.values()) {
      const ok = await this.filmRepository.reserveSeats(film, session, seats);
      if (!ok) {
        throw new BadRequestException(
          `One or more seats are already taken for session ${session}`,
        );
      }
    }

    const items = order.tickets.map((ticket) => ({
      ...ticket,
      id: randomUUID(),
    }));
    return plainToInstance(
      OrderResponseDto,
      { total: items.length, items },
      { excludeExtraneousValues: true },
    );
  }
}
