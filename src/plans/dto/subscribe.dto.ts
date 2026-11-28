import { IsOptional } from 'class-validator';

export class SubscribeDto {
  @IsOptional()
  planId?: number | string;
}
