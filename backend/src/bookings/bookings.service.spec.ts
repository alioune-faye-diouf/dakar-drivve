import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { BookingsService } from './bookings.service';
import { Booking, BookingStatus } from './booking.entity';
import { CarsService } from '../cars/cars.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateBookingDto } from './dto/create-booking.dto';

describe('BookingsService', () => {
  let service: BookingsService;
  let carsService: jest.Mocked<CarsService>;
  let dataSource: { transaction: jest.Mock };

  // Dates relatives à aujourd'hui : le test reste valide quelle que soit la date.
  const dayFromNow = (days: number) =>
    new Date(Date.now() + days * 86400000).toISOString().split('T')[0];

  const baseDto: CreateBookingDto = {
    car_id: 1,
    customer_name: 'Test Client',
    customer_email: 'test@example.com',
    customer_phone: '771234567',
    start_date: dayFromNow(10),
    end_date: dayFromNow(12),
  };

  const car = {
    id: 1,
    available: true,
    price_per_day: 150000,
  } as any;

  beforeEach(async () => {
    carsService = {
      findOne: jest.fn(),
    } as any;

    const bookingRepo = {
      find: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    } as unknown as Repository<Booking>;

    dataSource = {
      transaction: jest.fn(async (cb: any) => {
        const manager = {
          findOne: jest.fn().mockResolvedValue(car),
          getRepository: jest.fn().mockReturnValue({
            createQueryBuilder: jest.fn().mockReturnValue({
              where: jest.fn().mockReturnThis(),
              andWhere: jest.fn().mockReturnThis(),
              getCount: jest.fn().mockResolvedValue(0),
            }),
          }),
          create: jest.fn((entity: any, data: any) => ({ ...data })),
          save: jest.fn(async (entity: any, data: any) => ({ id: 42, ...data })),
        };
        return cb(manager);
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: CarsService, useValue: carsService },
        {
          provide: NotificationsService,
          useValue: { sendBookingNotification: jest.fn() },
        },
        { provide: getRepositoryToken(Booking), useValue: bookingRepo },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  it('should reject when end date is not after start date', async () => {
    carsService.findOne.mockResolvedValue(car as any);
    const dto = { ...baseDto, end_date: baseDto.start_date };
    await expect(service.create(dto)).rejects.toThrow();
  });

  it('should reject when start date is in the past', async () => {
    carsService.findOne.mockResolvedValue(car as any);
    const dto = { ...baseDto, start_date: '2020-01-01', end_date: '2020-01-03' };
    await expect(service.create(dto)).rejects.toThrow();
  });

  it('should reject when car is not found', async () => {
    carsService.findOne.mockResolvedValue(null as any);
    await expect(service.create(baseDto)).rejects.toThrow();
  });

  it('should reject when car is not available', async () => {
    carsService.findOne.mockResolvedValue({ ...car, available: false } as any);
    await expect(service.create(baseDto)).rejects.toThrow();
  });

  it('should reject when booking overlaps an existing reservation', async () => {
    carsService.findOne.mockResolvedValue(car as any);
    // make transaction's overlap count return 1
    dataSource.transaction.mockImplementationOnce(async (cb: any) => {
      const manager = {
        findOne: jest.fn().mockResolvedValue(car),
        getRepository: jest.fn().mockReturnValue({
          createQueryBuilder: jest.fn().mockReturnValue({
            where: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            getCount: jest.fn().mockResolvedValue(1),
          }),
        }),
        create: jest.fn((entity: any, data: any) => ({ ...data })),
        save: jest.fn(async (entity: any, data: any) => ({ id: 42, ...data })),
      };
      return cb(manager);
    });
    await expect(service.create(baseDto)).rejects.toThrow();
  });

  it('should create a booking with server-computed total', async () => {
    carsService.findOne.mockResolvedValue(car as any);
    const result = await service.create(baseDto);
    expect(result).toBeDefined();
    expect(result.total_amount).toBe(2 * 150000); // 2 days
  });
});
