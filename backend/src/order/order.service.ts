import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Film, FilmDocument } from '../films/schemas/film.schema';
import { OrderRequestDto } from './dto/order-request.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class OrderService {
  constructor(@InjectModel(Film.name) private filmModel: Model<FilmDocument>) {}

  async createOrder(order: OrderRequestDto): Promise<OrderResponseDto> {
    // 1. Проверяем, не заняты ли места
    for (const ticket of order.tickets) {
      const film = await this.filmModel.findOne({ id: ticket.film }).lean();
      const schedule = film?.schedule?.find((s) => s.id === ticket.session);

      if (!schedule) {
        throw new BadRequestException('Session not found');
      }

      const seatKey = `${ticket.row}:${ticket.seat}`;
      if (schedule.taken.includes(seatKey)) {
        throw new BadRequestException(`Seat ${seatKey} is already taken`);
      }
    }

    // 2. Добавляем занятые места через $addToSet
    for (const ticket of order.tickets) {
      const seatKey = `${ticket.row}:${ticket.seat}`;

      await this.filmModel.updateOne(
        {
          id: ticket.film,
          'schedule.id': ticket.session,
        },
        {
          $addToSet: {
            'schedule.$.taken': seatKey,
          },
        },
      );
    }

    // 3. Возвращаем результат с id
    const items = order.tickets.map((ticket) => ({
      ...ticket,
      id: randomUUID(),
    }));

    return {
      total: items.length,
      items,
    };
  }
}
