import { IsNotEmpty, IsString } from 'class-validator';

export class CreateCategoryDto {
  @IsString({ message: 'Nome obrigatório.' })
  @IsNotEmpty({ message: 'Nome obrigatório.' })
  name: string;
}
