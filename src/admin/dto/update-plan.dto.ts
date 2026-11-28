import { IsOptional } from 'class-validator';

export class UpdatePlanDto {
  @IsOptional()
  name?: string;

  @IsOptional()
  price?: number | string;

  @IsOptional()
  description?: string;

  @IsOptional()
  accessLevel?: number | string;
}
