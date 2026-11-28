import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreatePlanDto {
  @IsNotEmpty({ message: 'Nome e preço são obrigatórios.' })
  name: string;

  @IsNotEmpty({ message: 'Nome e preço são obrigatórios.' })
  price: number | string;

  @IsOptional()
  description?: string;

  @IsOptional()
  accessLevel?: number | string;
}
