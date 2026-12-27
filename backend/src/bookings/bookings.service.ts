import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Booking, BookingStatus } from './booking.entity';
import { Car } from '../cars/car.entity';
import { CarsService } from '../cars/cars.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateBookingDto, ISO_DATE_REGEX } from './dto/create-booking.dto';

/**
 * Analyse une date stricte AAAA-MM-JJ et vérifie qu'elle correspond à un jour
 * réel du calendrier (refuse 2026-02-31 par exemple).
 */
function parseDateOnly(value: string): Date | null {
  if (!ISO_DATE_REGEX.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (isNaN(date.getTime())) return null;
  if (date.toISOString().slice(0, 10) !== value) return null;
  return date;
}

@Injectable()
export class BookingsService {
  private readonly logger = new Logger(BookingsService.name);

  constructor(
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
    private carsService: CarsService,
    private notificationsService: NotificationsService,
    private dataSource: DataSource,
  ) {}

  async create(dto: CreateBookingDto): Promise<Booking> {
    const startDate = parseDateOnly(dto.start_date);
    const endDate = parseDateOnly(dto.end_date);

    if (!startDate || !endDate) {
      throw new BadRequestException('Dates invalides');
    }

    const today = new Date(new Date().toISOString().split('T')[0]);
    if (startDate < today) {
      throw new BadRequestException(
        'La date de début ne peut pas être dans le passé',
      );
    }
    if (endDate <= startDate) {
      throw new BadRequestException(
        'La date de fin doit être strictement postérieure à la date de début',
      );
    }

    const car = await this.carsService.findOne(dto.car_id);
    if (!car) {
      throw new NotFoundException('Voiture non trouvée');
    }
    if (!car.available) {
      throw new BadRequestException(
        "Ce véhicule n'est pas disponible à la location",
      );
    }

    const days = Math.ceil(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (!Number.isFinite(days) || days < 1) {
      throw new BadRequestException('Durée de réservation invalide');
    }
    const unitPrice = Number(car.price_per_day);
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      throw new BadRequestException('Tarif du véhicule invalide');
    }
    const total = Math.round(days * unitPrice * 100) / 100;

    // Transaction avec verrou pessimiste sur le véhicule pour éviter les doubles réservations simultanées
    const savedBooking = await this.dataSource.transaction(async (manager) => {
      // Verrouiller la ligne du véhicule
      const lockedCar = await manager.findOne(Car, {
        where: { id: dto.car_id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!lockedCar || !lockedCar.available) {
        throw new BadRequestException(
          "Ce véhicule n'est pas disponible à la location",
        );
      }

      // Vérifier les chevauchements de réservation
      const overlapping = await manager
        .getRepository(Booking)
        .createQueryBuilder('booking')
        .where('booking.car_id = :carId', { carId: dto.car_id })
        .andWhere('booking.status IN (:...statuses)', {
          statuses: [BookingStatus.PENDING, BookingStatus.CONFIRMED],
        })
        .andWhere('booking.start_date <= :endDate', { endDate })
        .andWhere('booking.end_date >= :startDate', { startDate })
        .getCount();

      if (overlapping > 0) {
        throw new BadRequestException(
          'Ce véhicule est déjà réservé sur la période sélectionnée',
        );
      }

      const booking = manager.create(Booking, {
        car_id: dto.car_id,
        customer_name: dto.customer_name.trim(),
        customer_email: dto.customer_email.trim(),
        customer_phone: dto.customer_phone.trim(),
        start_date: startDate,
        end_date: endDate,
        total_amount: total,
        status: BookingStatus.PENDING,
      });

      return manager.save(Booking, booking);
    });

    const fullBooking = await this.findOne(savedBooking.id);
    if (fullBooking) {
      void this.notificationsService
        .sendBookingNotification(fullBooking)
        .catch((error) =>
          this.logger.error('Échec de la notification de réservation', error),
        );
    }

    return savedBooking;
  }

  findAll(): Promise<Booking[]> {
    return this.bookingsRepository.find({ relations: ['car'] });
  }

  findOne(id: number): Promise<Booking | null> {
    return this.bookingsRepository.findOne({
      where: { id },
      relations: ['car'],
    });
  }

  async updateStatus(id: number, status: BookingStatus): Promise<Booking> {
    const existing = await this.findOne(id);
    if (!existing) {
      throw new NotFoundException(`Réservation ${id} introuvable`);
    }
    await this.bookingsRepository.update(id, { status });
    const updatedBooking = await this.findOne(id);

    if (!updatedBooking) {
      throw new NotFoundException(`Réservation ${id} introuvable`);
    }

    return updatedBooking;
  }
}
