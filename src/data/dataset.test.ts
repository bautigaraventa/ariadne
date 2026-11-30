// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { KB_DOCUMENTS, MILESTONES, NEW_HIRE, PEOPLE, REQUESTS } from './dataset';
import { getApprover, getKbDoc, getPerson, statusesOnDay } from './selectors';
// @ts-expect-error plain JS helper shared with the build check
import { scanDir } from '../../scripts/denylist.mjs';

describe('shared dataset — consistency with the pitch story', () => {
  it('has Maria as a QA engineer with team, start date, manager and vendor manager', () => {
    expect(NEW_HIRE.name).toMatch(/^Maria /);
    expect(NEW_HIRE.title).toBe('QA Engineer');
    expect(NEW_HIRE.team).toBeTruthy();
    expect(NEW_HIRE.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(getPerson(NEW_HIRE.managerId).role).toBe('manager');
    expect(getPerson(NEW_HIRE.vendorManagerId).role).toBe('vendor-manager');
  });

  it('files every standard request on Day 1', () => {
    for (const r of REQUESTS) {
      expect(r.dayFiled).toBe(1);
      expect(r.statusByDay[0]).toBe('not_filed');
      expect(r.statusByDay[1]).toBe('submitted');
    }
  });

  it('has fake, unique request IDs and resolvable references', () => {
    const ids = REQUESTS.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of REQUESTS) {
      expect(r.id).toMatch(/^REQ-D-\d{4}$/);
      expect(() => getApprover(r)).not.toThrow();
      expect(() => getKbDoc(r.kbDocId)).not.toThrow();
    }
    for (const d of KB_DOCUMENTS) expect(() => getPerson(d.ownerId)).not.toThrow();
  });

  it('has at least one request that gets stuck and is escalated', () => {
    const escalated = REQUESTS.filter((r) => r.escalation);
    expect(escalated.length).toBeGreaterThanOrEqual(1);
    for (const r of escalated) {
      expect(r.statusByDay[r.escalation!.day]).toBe('escalated');
      expect(() => getPerson(r.escalation!.escalatedToId)).not.toThrow();
    }
  });

  it('gets Maria fully set up within 1–3 days', () => {
    expect(Object.values(statusesOnDay(3)).every((s) => s === 'done')).toBe(true);
    const ready = MILESTONES.find((m) => m.id === 'm-ready')!;
    expect(ready.day).toBeGreaterThanOrEqual(1);
    expect(ready.day).toBeLessThanOrEqual(3);
  });

  it('person ids are unique', () => {
    const ids = PEOPLE.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('no identifiers copied from the reference screenshots', () => {
  it('the repository contains none of the denylisted names, ticket numbers or system ids', () => {
    expect(scanDir('.', ['node_modules', '.git', 'denylist.sha256.json', 'reference-screenshots'])).toEqual([]);
  });
});
