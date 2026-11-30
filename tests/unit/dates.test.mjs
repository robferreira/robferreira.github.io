import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ageOn, monthsBetween, formatDuration, careerMetrics, parseLocalDate } from '../../js/rf/lib/dates.js';

const words = {
  years: '{n} anos', year: '1 ano', months: '{n} meses', month: '1 mês', and: 'e', lessThanMonth: 'menos de 1 mês'
};

describe('parseLocalDate', () => {
  it('parses YYYY-MM-DD as local date', () => {
    const d = parseLocalDate('2026-11-01');
    assert.equal(d.getFullYear(), 2026);
    assert.equal(d.getMonth(), 10);
    assert.equal(d.getDate(), 1);
  });
});

describe('ageOn', () => {
  it('calculates age before and after birthday', () => {
    assert.equal(ageOn('1993-07-28', new Date(2026, 6, 27)), 32);
    assert.equal(ageOn('1993-07-28', new Date(2026, 6, 28)), 33);
  });
});

describe('monthsBetween / formatDuration', () => {
  it('counts whole months', () => {
    assert.equal(monthsBetween('2020-09-16', '2026-03-31'), 66);
  });
  it('formats years and months', () => {
    assert.equal(formatDuration(66, words), '5 anos e 6 meses');
    assert.equal(formatDuration(12, words), '1 ano');
    assert.equal(formatDuration(0, words), 'menos de 1 mês');
  });
});

describe('careerMetrics', () => {
  it('derives totals from career.json shape', () => {
    const career = {
      dataAndAiSince: { date: '2016-04-04' },
      jobs: [
        { company: 'A', start: '2012-07-18', end: '2016-04-02', roles: [{ title: { pt: 'x' }, start: '2012-07-18', end: '2016-04-02' }] },
        { company: 'B', start: '2026-04-06', end: null, roles: [{ title: { pt: 'Gerente' }, start: '2026-11-01', end: null }] }
      ]
    };
    const m = careerMetrics(career, new Date(2026, 10, 28));
    assert.equal(m.companies, 2);
    assert.ok(m.totalMonths > 100);
    assert.equal(m.current.job.company, 'B');
    assert.equal(m.current.role.title.pt, 'Gerente');
    assert.ok(m.dataAiMonths > 100);
  });
});
