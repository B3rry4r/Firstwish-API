import { Global, Module, Provider } from "@nestjs/common";
import { ENV } from "../env/env.module";
import { parseScreeningRules, type Env } from "../env/env";
import { AiWritingPort } from "./ai.port";
import { Clock, StandinClock, SystemClock } from "./clock.port";
import { EmailPort } from "./email.port";
import { GoogleIdentityPort } from "./google.port";
import { CodeGenerator, IdGenerator, StandinCodeGenerator, StandinIdGenerator, SystemCodeGenerator, SystemIdGenerator } from "./ids.port";
import { PaymentsPort } from "./payments.port";
import { PayoutProviderPort } from "./payout-provider.port";
import { RefundProviderPort } from "./refund-provider.port";
import { ImageSizesPort } from "./image-sizes.port";
import { SharpImageSizes } from "./adapters/sharp-image-sizes.adapter";
import { ClipLengthPort } from "./clip-length.port";
import { FfprobeClipLength } from "./adapters/ffprobe-clip-length.adapter";
import { MediaCleanPort } from "./media-clean.port";
import { FfmpegMediaClean } from "./adapters/ffmpeg-media-clean.adapter";
import { LimitedPort, portTimeouts, withTimeLimit } from "./time-limit";
import { UploadScreeningPort } from "./screening.port";
import { StoragePort } from "./storage.port";
import { STANDIN_STORAGE } from "./standin-storage";
import { AnthropicWriting } from "./adapters/anthropic.adapter";
import { GoogleOidc } from "./adapters/google.adapter";
import { BasicScreening } from "./adapters/basic-screening.adapter";
import { PaystackPayments } from "./adapters/paystack.adapter";
import { PaystackPayoutProvider } from "./adapters/paystack-payout-provider";
import { PaystackRefundProvider } from "./adapters/paystack-refund-provider";
import { StandinPayoutProvider } from "./adapters/standin-payout-provider";
import { StandinRefundProvider } from "./adapters/standin-refund-provider";
import { ResendEmail } from "./adapters/resend.adapter";
import { S3Storage, s3ConfigFor } from "./adapters/s3-storage.adapter";
import {
  StandinAiWriting,
  StandinEmail,
  StandinGoogle,
  StandinImageSizes,
  StandinClipLength,
  StandinMediaClean,
  StandinPayments,
  StandinScreening,
  StandinStorage,
} from "./adapters/standins";

const standin = (env: Env) => env.PROVIDERS === "standin";
const need = (v: string | undefined): string => v as string; // presence is checked by loadEnv for PROVIDERS=live
/** FF1: every port that calls a provider answers within its limit (PORT_TIMEOUTS_MS; the defaults are in time-limit.ts). */
const limited = <T extends object>(env: Env, name: LimitedPort, port: T): T => withTimeLimit(port, name, portTimeouts(env.PORT_TIMEOUTS_MS)[name]);

/** Every port, picked by PROVIDERS (and STORAGE_DRIVER for storage). Inject the abstract class. */
const providers: Provider[] = [
  { provide: Clock, inject: [ENV], useFactory: (env: Env) => (standin(env) ? new StandinClock(undefined, Number.parseInt(env.STANDIN_CLOCK_OFFSET ?? "0", 10)) : new SystemClock()) },
  {
    provide: IdGenerator,
    inject: [ENV, Clock],
    useFactory: (env: Env, clock: Clock) => (standin(env) ? new StandinIdGenerator(clock) : new SystemIdGenerator(clock)),
  },
  { provide: CodeGenerator, inject: [ENV], useFactory: (env: Env) => (standin(env) ? new StandinCodeGenerator() : new SystemCodeGenerator()) },
  {
    provide: PaymentsPort,
    inject: [ENV, Clock],
    useFactory: (env: Env, clock: Clock) =>
      limited(env, "payments", standin(env) ? new StandinPayments(clock, env.PAYSTACK_SECRET_KEY) : new PaystackPayments(need(env.PAYSTACK_SECRET_KEY), env.PAYSTACK_CALLBACK_URL)),
  },
  // PP1, WW3: the refund and settlement calls and the payout calls are their own ports beside the payments port, on the payments time limit
  {
    provide: RefundProviderPort,
    inject: [ENV],
    useFactory: (env: Env) => limited(env, "payments", standin(env) ? new StandinRefundProvider() : new PaystackRefundProvider(need(env.PAYSTACK_SECRET_KEY))),
  },
  {
    provide: PayoutProviderPort,
    inject: [ENV],
    useFactory: (env: Env) => limited(env, "payments", standin(env) ? new StandinPayoutProvider() : new PaystackPayoutProvider(need(env.PAYSTACK_SECRET_KEY))),
  },
  {
    provide: EmailPort,
    inject: [ENV],
    useFactory: (env: Env) => limited(env, "email", standin(env) ? new StandinEmail(env.STANDIN_MAIL_OUTBOX) : new ResendEmail(need(env.RESEND_API_KEY), need(env.MAIL_FROM), undefined, env.MAIL_FROM_NAME || undefined)),
  },
  // HP3: the stand-in storage is its own provider too, so the /v1/standin-storage route reads the same object store the port writes
  {
    provide: STANDIN_STORAGE,
    inject: [ENV, Clock],
    useFactory: (env: Env, clock: Clock) =>
      standin(env) ? new StandinStorage(clock, undefined, env.NODE_ENV === "test" ? undefined : `${env.API_PUBLIC_URL.replace(/\/+$/, "")}/v1/standin-storage`, undefined, env.STANDIN_STORAGE_DIR) : null,
  },
  {
    provide: StoragePort,
    inject: [ENV, Clock, STANDIN_STORAGE],
    useFactory: (env: Env, clock: Clock, fake: StandinStorage | null) => limited(env, "storage", fake ?? new S3Storage(s3ConfigFor(env), clock)),
  },
  {
    provide: AiWritingPort,
    inject: [ENV],
    useFactory: (env: Env) => limited(env, "ai", standin(env) ? new StandinAiWriting() : new AnthropicWriting(need(env.ANTHROPIC_API_KEY), need(env.ANTHROPIC_MODEL))),
  },
  {
    provide: GoogleIdentityPort,
    inject: [ENV, Clock],
    useFactory: (env: Env, clock: Clock) =>
      limited(env, "google", standin(env) ? new StandinGoogle() : new GoogleOidc(need(env.GOOGLE_CLIENT_ID), need(env.GOOGLE_CLIENT_SECRET), clock)),
  },
  { provide: UploadScreeningPort, inject: [ENV], useFactory: (env: Env) => limited(env, "screening", standin(env) ? new StandinScreening(parseScreeningRules(env.STANDIN_SCREENING ?? "") ?? []) : new BasicScreening()) },
  // X22: the image-sizes port; the real adapter reads and writes through the storage port (the sized copy never passes through a request)
  {
    provide: ImageSizesPort,
    inject: [ENV, StoragePort],
    useFactory: (env: Env, storage: StoragePort) => limited(env, "imageSizes", standin(env) ? new StandinImageSizes(storage) : new SharpImageSizes(storage)),
  },
  // IL1a: a clip's length is read from the stored file (ffprobe on the real server, a header reader in the stand-in)
  {
    provide: ClipLengthPort,
    inject: [ENV, StoragePort],
    useFactory: (env: Env, storage: StoragePort) =>
      limited(env, "clipLength", standin(env) ? new StandinClipLength(storage) : new FfprobeClipLength((key) => storage.signDownload(key, 300))),
  },
  // IM3: a voice, a clip and a Studio sound lose their location and device tags at confirm (ffmpeg on the real server, a stand-in that rewrites nothing)
  {
    provide: MediaCleanPort,
    inject: [ENV, StoragePort],
    useFactory: (env: Env, storage: StoragePort) => limited(env, "mediaClean", standin(env) ? new StandinMediaClean(storage) : new FfmpegMediaClean(storage)),
  },
];

@Global()
@Module({
  providers,
  exports: [STANDIN_STORAGE, Clock, IdGenerator, CodeGenerator, PaymentsPort, RefundProviderPort, PayoutProviderPort, EmailPort, StoragePort, AiWritingPort, UploadScreeningPort, GoogleIdentityPort, ImageSizesPort, ClipLengthPort, MediaCleanPort],
})
export class ProvidersModule {}
