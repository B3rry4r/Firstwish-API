import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { EnvError, loadEnv } from "./common/env/env";
import { AppModule } from "./app.module";
import { setupApp } from "./app.setup";

async function bootstrap(): Promise<void> {
  let port: number;
  try {
    port = loadEnv().PORT; // fail before anything else starts, naming each bad variable
  } catch (e) {
    if (e instanceof EnvError) {
      process.stderr.write(e.message + "\n");
      process.exit(1);
    }
    throw e;
  }
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { rawBody: true });
  setupApp(app);
  app.enableShutdownHooks();
  await app.listen(port);
  // SW4 G0-17: Node closes an idle connection after 5 s; a proxy in front (the web app's rewrite) reuses it a moment later and gets ECONNRESET. Hold it longer than the proxy does.
  const http = app.getHttpServer() as { keepAliveTimeout: number; headersTimeout: number };
  http.keepAliveTimeout = 65_000;
  http.headersTimeout = 66_000;
  process.stdout.write(`Firstwish API listening on port ${port}\n`);
}

void bootstrap();
