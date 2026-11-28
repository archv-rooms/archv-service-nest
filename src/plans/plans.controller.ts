import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { SubscribeDto } from './dto/subscribe.dto';

@Controller('api/plans')
export class PlansController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list() {
    const plans = await this.prisma.plan.findMany();
    return { success: true, data: { plans }, message: 'Planos recuperados com sucesso.' };
  }

  @Post('subscribe')
  @UseGuards(JwtAuthGuard)
  async subscribe(@Req() req: any, @Body() dto: SubscribeDto) {
    const userId = req.user.id;

    await this.prisma.subscription.updateMany({
      where: { userId, status: 'ACTIVE' },
      data: { status: 'CANCELLED' },
    });

    const subscription = await this.prisma.subscription.create({
      data: { userId, planId: Number(dto.planId), status: 'ACTIVE' },
    });

    return { success: true, data: { subscription }, message: 'Assinatura realizada com sucesso.' };
  }
}
