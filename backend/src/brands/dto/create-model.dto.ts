import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  Min,
  Max,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateModelDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  brand_id: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  category?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1950)
  @Max(2100)
  year_start?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1950)
  @Max(2100)
  year_end?: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  default_fuel_type?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  default_transmission?: string;
}
