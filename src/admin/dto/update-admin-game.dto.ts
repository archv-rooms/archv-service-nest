import { IsOptional } from 'class-validator';

export class UpdateAdminGameDto {
  @IsOptional()
  title?: string;

  @IsOptional()
  platform?: string;

  @IsOptional()
  coverUrl?: string;

  @IsOptional()
  accessLevel?: number | string;

  @IsOptional()
  planId?: number | string | null;
}
