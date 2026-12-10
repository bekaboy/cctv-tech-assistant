import { advanceLeadToSurvey, createLead, loadJobDetail, type ServiceContext } from '../jobService';
import { MemoryJobStore } from '../memoryStore';

let uid = 0;

function context(): ServiceContext {
  return {
    now: () => '2026-12-10T09:00:00.000Z',
    newId: () => {
      uid += 1;
      return `id-${uid}`;
    },
  };
}

const lead = {
  customerName: 'Bekele Residence',
  customerPhone: '+251911000000',
  siteName: 'Bole site',
  siteAddress: 'Bole, Addis Ababa',
  jobType: 'installation',
  assignee: 'Technician One',
  consent: true,
  scopeNote: 'Six cameras and one recorder',
};

async function storeWithLead() {
  const store = new MemoryJobStore();
  await store.initialize();
  const job = await createLead(store, lead, context());
  return { store, job };
}

describe('createLead', () => {
  it('creates a local-only job with a stable reference and audit/outbox records', async () => {
    const { store, job } = await storeWithLead();
    expect(job.reference).toBe('CCT-1001');
    expect(job.stage).toBe('lead');
    expect(job.syncState).toBe('local_only');

    const detail = await loadJobDetail(store, job.id);
    expect(detail?.customer.name).toBe('Bekele Residence');
    expect(detail?.site.name).toBe('Bole site');
    expect(detail?.outbox).toHaveLength(1);
    expect(detail?.outbox[0]?.state).toBe('queued');
    expect(store.auditEvents()).toHaveLength(1);
    expect(store.auditEvents()[0]?.eventType).toBe('job.created');
  });

  it('reuses an existing customer and site across jobs', async () => {
    const { store, job } = await storeWithLead();
    const second = await createLead(store, lead, context());

    expect(second.reference).toBe('CCT-1002');
    const firstDetail = await loadJobDetail(store, job.id);
    const secondDetail = await loadJobDetail(store, second.id);
    expect(secondDetail?.customer.id).toBe(firstDetail?.customer.id);
    expect(secondDetail?.site.id).toBe(firstDetail?.site.id);
    expect(await store.listJobs()).toHaveLength(2);
  });

  it('rejects a lead without consent', async () => {
    const store = new MemoryJobStore();
    await store.initialize();
    await expect(createLead(store, { ...lead, consent: false }, context())).rejects.toThrow();
    expect(await store.listJobs()).toHaveLength(0);
  });
});

describe('advanceLeadToSurvey', () => {
  it('moves a complete lead to survey and records the event', async () => {
    const { store, job } = await storeWithLead();
    const result = await advanceLeadToSurvey(store, job.id, context());

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.job.stage).toBe('survey');
    expect(result.job.syncState).toBe('local_only');

    const detail = await loadJobDetail(store, job.id);
    expect(detail?.stageEvents).toHaveLength(1);
    expect(detail?.stageEvents[0]?.fromStage).toBe('lead');
    expect(detail?.stageEvents[0]?.toStage).toBe('survey');
    expect(detail?.outbox).toHaveLength(2);
    expect(store.auditEvents()).toHaveLength(2);
  });

  it('refuses a second transition from the same stale lead', async () => {
    const { store, job } = await storeWithLead();
    await advanceLeadToSurvey(store, job.id, context());
    const second = await advanceLeadToSurvey(store, job.id, context());

    expect(second.ok).toBe(false);
    if (second.ok) return;
    expect(second.reason).toBe('wrong_stage');
    expect(await store.listStageEvents(job.id)).toHaveLength(1);
  });

  it('reports a missing job', async () => {
    const store = new MemoryJobStore();
    await store.initialize();
    const result = await advanceLeadToSurvey(store, 'missing', context());
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe('not_found');
  });
});
