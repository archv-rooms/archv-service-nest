import { IsNotEmpty } from 'class-validator';

export class GrantPlanDto {
  @IsNotEmpty({ message: 'planId obrigatório.' })
  planId: number | string;
}
