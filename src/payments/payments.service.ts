import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { MercadoPagoService } from './mercadopago.service';

const EXCLUDED_PAYMENT_TYPES = [{ id: 'credit_card' }, { id: 'debit_card' }, { id: 'ticket' }];

interface WebhookBody {
  type?: string;
  data?: { id?: string | number };
}

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mercadoPago: MercadoPagoService,
    private readonly emailService: EmailService,
    private readonly config: ConfigService,
  ) {}

  async checkout(userId: number, planIdRaw?: number | string) {
    const planId = parseInt(String(planIdRaw));

    if (isNaN(planId) || !planId) {
      throw new BadRequestException('O ID do plano é obrigatório e deve ser um número inteiro.');
    }

    const plan = await this.prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) {
      throw new NotFoundException('Plano não encontrado.');
    }

    const existingSubscription = await this.prisma.subscription.findFirst({
      where: { userId, status: 'ACTIVE' },
    });
    if (existingSubscription) {
      throw new BadRequestException('Usuário já possui uma assinatura ativa.');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });

    const frontendUrl = this.config.get<string>('FRONTEND_URL');

    const preference = await this.mercadoPago.createPreference({
      items: [
        {
          id: String(plan.id),
          title: `Archv Rooms - Plano ${plan.name}`,
          quantity: 1,
          unit_price: plan.price,
          currency_id: 'BRL',
        },
      ],
      payer: { email: user?.email, name: user?.name },
      payment_methods: { excluded_payment_types: EXCLUDED_PAYMENT_TYPES },
      metadata: { userId, planId },
      notification_url: `${this.config.get<string>('BACKEND_URL')}/webhook/mercadopago`,
      back_urls: {
        success: `${frontendUrl}/payment-success`,
        failure: `${frontendUrl}/error`,
        pending: `${frontendUrl}/payment-success`,
      },
      auto_return: 'approved',
    });

    return { preferenceId: preference.id, initPoint: preference.init_point };
  }

  async donate(amount?: number | string, name?: string, email?: string) {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      throw new BadRequestException('Valor da doação inválido.');
    }

    if (!email) {
      throw new BadRequestException('E-mail é obrigatório para doação.');
    }

    const frontendUrl = this.config.get<string>('FRONTEND_URL');

    const preference = await this.mercadoPago.createPreference({
      items: [
        {
          id: 'donation',
          title: 'Doação - Archv Rooms',
          quantity: 1,
          unit_price: Number(amount),
          currency_id: 'BRL',
        },
      ],
      payer: { email, name: name || 'Apoiador' },
      payment_methods: { excluded_payment_types: EXCLUDED_PAYMENT_TYPES },
      metadata: {
        type: 'donation',
        donorEmail: email,
        donorName: name || 'Apoiador',
        amount: Number(amount),
      },
      notification_url: `${this.config.get<string>('BACKEND_URL')}/webhook/mercadopago`,
      back_urls: {
        success: `${frontendUrl}/donate-thanks`,
        failure: `${frontendUrl}/donate`,
        pending: `${frontendUrl}/donate-thanks`,
      },
      auto_return: 'approved',
    });

    return { preferenceId: preference.id, initPoint: preference.init_point };
  }

  async handleWebhook(body: WebhookBody) {
    if (body?.type !== 'payment') return;

    const paymentId = body.data?.id;
    if (!paymentId) return;

    const payment = await this.mercadoPago.getPayment(paymentId);
    if (payment.status !== 'approved') return;

    const metadata = payment.metadata;

    if (metadata?.type === 'donation') {
      const donorEmail = metadata.donor_email ?? metadata.donorEmail;
      const donorName = metadata.donor_name ?? metadata.donorName;

      if (donorEmail) {
        await this.emailService.sendDonationEmail(
          donorEmail,
          donorName || 'Apoiador',
          Number(metadata.amount).toFixed(2),
        );
      }
      return;
    }

    const userId = metadata?.user_id ?? metadata?.userId;
    const planId = metadata?.plan_id ?? metadata?.planId;
    if (!userId || !planId) {
      console.error('Webhook sem metadata userId/planId:', metadata);
      return;
    }

    const existing = await this.prisma.subscription.findFirst({
      where: { userId: Number(userId), status: 'ACTIVE' },
    });
    if (existing) return;

    const subscription = await this.prisma.subscription.create({
      data: { userId: Number(userId), planId: Number(planId), status: 'ACTIVE' },
    });

    await this.prisma.payment.create({
      data: {
        userId: Number(userId),
        subscriptionId: subscription.id,
        mpPaymentId: String(paymentId),
        amount: payment.transaction_amount ?? 0,
        status: payment.status,
        method: payment.payment_type_id,
        description: payment.description || null,
      },
    });

    const [user, plan] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: Number(userId) },
        select: { email: true, name: true },
      }),
      this.prisma.plan.findUnique({
        where: { id: Number(planId) },
        select: { name: true },
      }),
    ]);

    if (user && plan) {
      await this.emailService.sendPaymentConfirmationEmail(user.email, user.name, plan.name);
    }
  }
}
