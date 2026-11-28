import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateAdminGameDto {
  @IsString({ message: 'Título é obrigatório.' })
  @IsNotEmpty({ message: 'Título é obrigatório.' })
  title: string;

  @IsString({ message: 'Plataforma é obrigatória.' })
  @IsNotEmpty({ message: 'Plataforma é obrigatória.' })
  platform: string;

  @IsOptional()
  coverUrl?: string;

  @IsOptional()
  accessLevel?: number | string;

  @IsOptional()
  planId?: number | string | null;
}
