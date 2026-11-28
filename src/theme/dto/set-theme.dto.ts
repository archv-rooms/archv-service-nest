import { IsNotEmpty, IsString } from 'class-validator';

export class SetThemeDto {
  @IsString({ message: 'themeKey is required' })
  @IsNotEmpty({ message: 'themeKey is required' })
  themeKey: string;
}
