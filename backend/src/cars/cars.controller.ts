import {
  Controller, Get, Post, Body, Param, Put, Delete, Header,
  UseGuards, ParseIntPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { NotFoundException } from '@nestjs/common';
import { CarsService } from './cars.service';
import { Car } from './car.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateCarDto } from './dto/create-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';

@Controller('cars')
export class CarsController {
  constructor(private readonly carsService: CarsService) {}

  @Get()
  findAll(): Promise<Car[]> {
    return this.carsService.findAll();
  }

  @Get('available')
  @Header('Cache-Control', 'public, max-age=60, stale-while-revalidate=300')
  findAvailable(): Promise<Car[]> {
    return this.carsService.findAvailable();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Car> {
    const car = await this.carsService.findOne(id);
    if (!car) {
      throw new NotFoundException(`La voiture #${id} n'existe pas`);
    }
    return car;
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateCarDto): Promise<Car> {
    return this.carsService.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCarDto,
  ): Promise<Car> {
    return this.carsService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.carsService.remove(id);
  }
}
