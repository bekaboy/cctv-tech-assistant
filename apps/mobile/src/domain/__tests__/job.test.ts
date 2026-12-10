import { evaluateGate, nextStage, stageIndex } from '../job';

const completeLead = {
  customerId: 'customer-1',
  siteId: 'site-1',
  consentAt: '2026-12-10T09:00:00.000Z',
  assignee: 'Technician One',
};

describe('job stages', () => {
  it('orders the eight stages', () => {
    expect(stageIndex('lead')).toBe(0);
    expect(stageIndex('maintain')).toBe(7);
    expect(nextStage('lead')).toBe('survey');
    expect(nextStage('maintain')).toBeNull();
  });
});

describe('lead gate', () => {
  it('passes when customer, site, consent, and assignee exist', () => {
    const gate = evaluateGate('lead', completeLead);
    expect(gate.canAdvance).toBe(true);
    expect(gate.nextStage).toBe('survey');
    expect(gate.items.every(item => item.complete)).toBe(true);
  });

  it('blocks a missing assignee', () => {
    const gate = evaluateGate('lead', { ...completeLead, assignee: '  ' });
    expect(gate.canAdvance).toBe(false);
    expect(gate.items.find(item => item.key === 'assignee')?.complete).toBe(false);
  });

  it('blocks missing consent', () => {
    const gate = evaluateGate('lead', { ...completeLead, consentAt: '' });
    expect(gate.canAdvance).toBe(false);
    expect(gate.items.find(item => item.key === 'consent')?.complete).toBe(false);
  });
});

describe('survey gate', () => {
  it('stays locked because survey capture is not implemented', () => {
    const gate = evaluateGate('survey', completeLead);
    expect(gate.canAdvance).toBe(false);
    expect(gate.implemented).toBe(false);
    expect(gate.items.map(item => item.key)).toEqual([
      'survey_template',
      'site_photo',
      'service_notes',
      'unknowns',
    ]);
    expect(gate.items.every(item => !item.complete)).toBe(true);
  });
});
