import {
  IsString,
  IsNumber,
  IsBoolean,
  IsOptional,
  Min,
  Max,
  IsIn,
  MaxLength,
  ArrayMaxSize,
  IsArray,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCarDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  brand: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  brand_id?: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  model: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  model_id?: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1990)
  @Max(2030)
  year: number;

  @IsString()
  @MaxLength(2000)
  description: string;

  @IsString()
  @IsIn(['Automatique', 'Manuelle'])
  transmission: string;

  @IsString()
  @IsIn(['Essence', 'Diesel', 'Hybride', 'Électrique'])
  fuel_type: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(2000)
  horsepower: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(20)
  seats: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1000)
  @Max(100_000_000)
  price_per_day: number;

  @IsOptional()
  @IsBoolean()
  available?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  image_url?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  features?: string[];
}
