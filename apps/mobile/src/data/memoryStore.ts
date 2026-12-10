import type { AuditEvent, Customer, Job, OutboxEntry, Site, StageEvent } from '../domain/job';
import type { JobStore, NewLeadBundle, TransitionBundle } from './store';

function clone<T extends object>(value: T): T {
  return { ...value };
}

/**
 * Session-memory store for the web preview and for tests. It is intentionally
 * not described as durable: the web build does not have a working SQLite
 * driver in Expo SDK 50.
 */
export class MemoryJobStore implements JobStore {
  private customers: Customer[] = [];
  private sites: Site[] = [];
  private jobs: Job[] = [];
  private stageEvents: StageEvent[] = [];
  private auditLog: AuditEvent[] = [];
  private outbox: OutboxEntry[] = [];
  private nextRef = 1001;

  async initialize(): Promise<void> {
    // No schema to create.
  }

  async nextReference(): Promise<string> {
    const reference = `CCT-${this.nextRef}`;
    this.nextRef += 1;
    return reference;
  }

  async findCustomer(name: string, phone: string | null): Promise<Customer | null> {
    const normalizedName = name.trim().toLowerCase();
    const normalizedPhone = phone?.trim() || null;
    const match = this.customers.find(
      customer =>
        customer.name.trim().toLowerCase() === normalizedName &&
        (customer.phone?.trim() || null) === normalizedPhone
    );
    return match ? clone(match) : null;
  }

  async findSite(customerId: string, name: string): Promise<Site | null> {
    const normalizedName = name.trim().toLowerCase();
    const match = this.sites.find(
      site => site.customerId === customerId && site.name.trim().toLowerCase() === normalizedName
    );
    return match ? clone(match) : null;
  }

  async insertLead(bundle: NewLeadBundle): Promise<void> {
    if (bundle.customer) this.customers.push(clone(bundle.customer));
    if (bundle.site) this.sites.push(clone(bundle.site));
    this.jobs.push(clone(bundle.job));
    this.auditLog.push(clone(bundle.audit));
    this.outbox.push(clone(bundle.outbox));
  }

  async listJobs(): Promise<Job[]> {
    return [...this.jobs]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map(job => clone(job));
  }

  async getJob(id: string): Promise<Job | null> {
    const job = this.jobs.find(item => item.id === id);
    return job ? clone(job) : null;
  }

  async getCustomer(id: string): Promise<Customer | null> {
    const customer = this.customers.find(item => item.id === id);
    return customer ? clone(customer) : null;
  }

  async getSite(id: string): Promise<Site | null> {
    const site = this.sites.find(item => item.id === id);
    return site ? clone(site) : null;
  }

  async listStageEvents(jobId: string): Promise<StageEvent[]> {
    return this.stageEvents
      .filter(event => event.jobId === jobId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(event => clone(event));
  }

  async listOutbox(jobId: string): Promise<OutboxEntry[]> {
    return this.outbox.filter(entry => entry.entityId === jobId).map(entry => clone(entry));
  }

  async transitionStage(bundle: TransitionBundle): Promise<boolean> {
    const index = this.jobs.findIndex(job => job.id === bundle.jobId);
    if (index < 0) return false;
    const job = this.jobs[index]!;
    if (job.stage !== bundle.fromStage) return false;

    this.jobs[index] = { ...job, stage: bundle.toStage, updatedAt: bundle.updatedAt };
    this.stageEvents.push(clone(bundle.stageEvent));
    this.auditLog.push(clone(bundle.audit));
    this.outbox.push(clone(bundle.outbox));
    return true;
  }

  /** Test and audit helper; not part of the shared store contract. */
  auditEvents(): AuditEvent[] {
    return this.auditLog.map(event => clone(event));
  }
}

export function createJobStore(): JobStore {
  return new MemoryJobStore();
}
