import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createShell, COMMANDS } from '../../js/rf/lib/terminal.js';

const t = (key, params = {}) => {
  const map = {
    'term.notFound': `nf:${params.cmd}`,
    'term.help.title': 'help',
    'term.whoami': `visitor/${params.name}`,
    'term.themeUsage': 'usage theme',
    'term.themeSet': `theme=${params.theme}`,
    'term.sudo': 'no sudo',
    'term.rmrf': 'no rm',
    'term.bye': 'bye',
    'common.years': '{n}y', 'common.year': '1y', 'common.months': '{n}m', 'common.month': '1m', 'common.and': '&', 'common.lessThanMonth': '<1m'
  };
  if (key.startsWith('term.help.')) return key.slice(10);
  return map[key] || key;
};
const pick = (v) => (v && v.pt) || v || '';

describe('createShell', () => {
  it('exposes the documented commands', () => {
    assert.ok(COMMANDS.includes('help'));
    assert.ok(COMMANDS.includes('exit'));
  });

  it('never evaluates arbitrary input', () => {
    const shell = createShell({ data: { profile: { name: 'R', about: [] } }, t, pick, lang: () => 'pt', actions: {} });
    const result = shell.exec('__proto__');
    assert.match(result.lines[0][0].text, /^nf:/);
  });

  it('runs help and whoami', () => {
    const shell = createShell({ data: { profile: { name: 'Robinson', about: [{ pt: 'bio' }] } }, t, pick, lang: () => 'pt', actions: {} });
    assert.ok(shell.exec('help').lines.length > 5);
    assert.equal(shell.exec('whoami').lines[0][0].text, 'visitor/Robinson');
  });

  it('handles theme and easter eggs without side effects when actions are absent', () => {
    const shell = createShell({ data: {}, t, pick, lang: () => 'pt', actions: {} });
    assert.equal(shell.exec('theme dark').lines[0][0].text, 'theme=dark');
    assert.equal(shell.exec('sudo rm -rf /').lines[0][0].text, 'no sudo');
    assert.equal(shell.exec('rm -rf /').lines[0][0].text, 'no rm');
  });

  it('autocompletes commands', () => {
    const shell = createShell({ data: {}, t, pick, lang: () => 'pt', actions: {} });
    assert.ok(shell.complete('hel').includes('help'));
  });
});
