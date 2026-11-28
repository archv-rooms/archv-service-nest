import { Body, Controller, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaymentsService } from './payments.service';
import { CheckoutDto } from './dto/checkout.dto';
import { DonationDto } from './dto/donation.dto';

@Controller()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('api/checkout')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  async checkout(@Req() req: any, @Body() dto: CheckoutDto) {
    const data = await this.paymentsService.checkout(req.user.id, dto.planId);
    return { success: true, data, message: 'Preferência de pagamento criada com sucesso.' };
  }

  @Post('api/donation')
  @HttpCode(200)
  async donate(@Body() dto: DonationDto) {
    const data = await this.paymentsService.donate(dto.amount, dto.name, dto.email);
    return { success: true, data, message: 'Preferência de doação criada com sucesso.' };
  }

  @Post('webhook/mercadopago')
  @HttpCode(200)
  async webhook(@Body() body: { type?: string; data?: { id?: string | number } }) {
    await this.paymentsService.handleWebhook(body);
  }
}
