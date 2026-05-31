import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const dockerHealthHandler = (_req: any, res: any) => res.status(200).json({ status: 'ok' });
  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.get('/health', dockerHealthHandler);
  expressApp.get('/api/health', dockerHealthHandler);
  
  app.enableCors({
    origin: ['http://localhost:3000', 'http://frontend:3000'],
    credentials: true,
  });
  
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  
  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`Energy Platform Backend running on http://localhost:${port}/api`);
}
bootstrap();
