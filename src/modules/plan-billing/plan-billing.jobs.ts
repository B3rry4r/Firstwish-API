import { Injectable, Logger, OnApplicationBootstrap, OnModuleInit } from "@nestjs/common";
import { Clock } from "../../common/ports/clock.port";
import { JobContext, JobResult, JobsService } from "../jobs/jobs.service";
import { PlanBillingService } from "./plan-billing.service";

/** The two jobs' one row each (a subject prefix, so a bundle that registers the kind itself is not replaced). */
export const RENEW_SWEEP_KEY = "g6-billing:renew";
export const VAULT_SWEEP_KEY = "g6-billing:vault";
const HOUR = 3_600_000;

/**
 * G6: plan renewals by card (kind plan-period, every hour) and Vault overage bills (kind vault-billing, every hour; a month is billed once
 * it has closed). Recorded runs of the jobs frame, never because a page is open. Not run in tests, which call the service.
 */
@Injectable()
export class PlanBillingJobs implements OnModuleInit, OnApplicationBootstrap {
  private readonly log = new Logger("plan-billing-jobs");

  constructor(
    private readonly jobs: JobsService,
    private readonly clock: Clock,
    private readonly billing: PlanBillingService,
  ) {}

  onModuleInit(): void {
    if (process.env.NODE_ENV === "test") return;
    this.registerAll();
  }

  registerAll(): void {
    this.jobs.registerSubject("plan-period", "g6-billing:", (c) => this.renewals(c));
    this.jobs.registerSubject("vault-billing", "g6-billing:", (c) => this.vault(c));
  }

  onApplicationBootstrap(): void {
    if (process.env.NODE_ENV === "test") return;
    this.scheduleAll().catch((e: unknown) => this.log.error(`could not schedule the billing jobs: ${String(e)}`));
  }

  async scheduleAll(): Promise<void> {
    const now = this.clock.now();
    await this.jobs.schedule("plan-period", now, RENEW_SWEEP_KEY);
    await this.jobs.schedule("vault-billing", now, VAULT_SWEEP_KEY);
  }

  async renewals(c: JobContext): Promise<JobResult> {
    return { changed: await this.billing.sweepRenewals(), again: new Date(c.now.getTime() + HOUR) };
  }

  async vault(c: JobContext): Promise<JobResult> {
    return { changed: await this.billing.billVaultMonths(), again: new Date(c.now.getTime() + HOUR) };
  }
}
