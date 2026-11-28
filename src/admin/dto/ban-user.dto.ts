import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class BanUserDto {
  @IsString({ message: 'Motivo obrigatório.' })
  @IsNotEmpty({ message: 'Motivo obrigatório.' })
  reason: string;

  @IsOptional()
  type?: string;

  @IsOptional()
  durationHours?: number;
}
