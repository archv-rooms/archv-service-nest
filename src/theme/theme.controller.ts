import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AdminGuard } from '../auth/guards/admin.guard';
import { SetThemeDto } from './dto/set-theme.dto';

@Controller('api/admin/theme')
export class ThemeController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async getTheme() {
    const config = await this.prisma.globalConfig.upsert({
      where: { id: 1 },
      update: {},
      create: { id: 1, themeKey: 'default' },
    });

    return { themeKey: config.themeKey };
  }

  @Post()
  @HttpCode(200)
  @UseGuards(AdminGuard)
  async setTheme(@Body() dto: SetThemeDto) {
    const config = await this.prisma.globalConfig.upsert({
      where: { id: 1 },
      update: { themeKey: dto.themeKey },
      create: { id: 1, themeKey: dto.themeKey },
    });

    return { themeKey: config.themeKey };
  }
}
