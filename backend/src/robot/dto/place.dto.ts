import { IsInt, Min, Max } from 'class-validator';

export class PlaceDto {
  @IsInt()
  @Min(0)
  @Max(4)
  x: number;

  @IsInt()
  @Min(0)
  @Max(4)
  y: number;
}
