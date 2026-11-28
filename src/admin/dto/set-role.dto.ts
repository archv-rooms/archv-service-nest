import { IsIn } from 'class-validator';

export class SetRoleDto {
  @IsIn(['admin', 'user'], { message: 'Role inválida.' })
  role: string;
}
