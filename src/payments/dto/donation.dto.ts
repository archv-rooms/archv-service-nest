import { IsOptional } from 'class-validator';

export class DonationDto {
  @IsOptional()
  amount?: number | string;

  @IsOptional()
  name?: string;

  @IsOptional()
  email?: string;
}
