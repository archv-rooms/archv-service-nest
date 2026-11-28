import { IsNotEmpty } from 'class-validator';

export class AddGameToCategoryDto {
  @IsNotEmpty({ message: 'gameId obrigatório.' })
  gameId: number | string;
}
