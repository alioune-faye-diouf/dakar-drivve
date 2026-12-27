import { ArrayMaxSize, IsArray, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ReorderPhotosDto {
  @IsArray()
  @ArrayMaxSize(50)
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  orderedIds: number[];
}
