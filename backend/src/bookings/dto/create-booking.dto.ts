import {
  IsInt,
  IsString,
  IsEmail,
  IsNotEmpty,
  Min,
  MaxLength,
  MinLength,
  Matches,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export const SENEGAL_PHONE_REGEX = /^(77|78|76|70)\d{7}$/;
export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateBookingDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  car_id: number;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  customer_name: string;

  @Transform(trim)
  @IsEmail()
  @MaxLength(254)
  customer_email: string;

  @Transform(trim)
  @IsString()
  @Matches(SENEGAL_PHONE_REGEX, {
    message: 'Numéro de téléphone sénégalais invalide (ex: 77XXXXXXX)',
  })
  customer_phone: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @Matches(ISO_DATE_REGEX, {
    message: 'La date de début doit être au format AAAA-MM-JJ',
  })
  start_date: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @Matches(ISO_DATE_REGEX, {
    message: 'La date de fin doit être au format AAAA-MM-JJ',
  })
  end_date: string;
}
