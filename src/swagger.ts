import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Archv.rooms API')
    .setDescription('Documentação das APIs do projeto Archv.rooms')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  document.security = [{ bearer: [] }];

  SwaggerModule.setup('docs', app, document, { jsonDocumentUrl: 'docs.json' });
}
