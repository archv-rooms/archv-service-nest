import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MercadoPagoConfig, Payment, Preference } from 'mercadopago';

type PreferenceBody = Parameters<Preference['create']>[0]['body'];

@Injectable()
export class MercadoPagoService {
  private readonly client: MercadoPagoConfig;

  constructor(config: ConfigService) {
    this.client = new MercadoPagoConfig({
      accessToken: config.get<string>('MP_ACCESS_TOKEN') ?? '',
    });
  }

  createPreference(body: PreferenceBody) {
    return new Preference(this.client).create({ body });
  }

  getPayment(id: string | number) {
    return new Payment(this.client).get({ id });
  }
}
