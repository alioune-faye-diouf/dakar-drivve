import { IsIn, IsInt, Matches, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { SENEGAL_PHONE_REGEX } from '../../bookings/dto/create-booking.dto';

export class InitiatePaymentDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  bookingId: number;

  @IsIn(['wave', 'orange_money'])
  payment_method: string;

  @Matches(SENEGAL_PHONE_REGEX, {
    message: 'Numéro de téléphone sénégalais invalide (ex: 77XXXXXXX)',
  })
  customer_phone: string;
}
