import { IsOptional } from 'class-validator';

export class CheckoutDto {
  @IsOptional()
  planId?: number | string;
}
