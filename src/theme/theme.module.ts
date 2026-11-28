import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ThemeController } from './theme.controller';

@Module({
  imports: [AuthModule],
  controllers: [ThemeController],
})
export class ThemeModule {}
