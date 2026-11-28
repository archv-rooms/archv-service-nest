import { IsIn } from 'class-validator';

export class SetStatusDto {
  @IsIn(['admin', 'user', 'banned'], { message: 'Role inválida.' })
  role: string;
}
