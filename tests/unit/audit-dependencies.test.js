import { describe, expect, it } from 'vitest';
import { evaluateAudit } from '../../scripts/audit-dependencies.js';

const packages = {
  '': { devDependencies: { 'vite-plugin-pwa': '2.0.0' } },
  'node_modules/vite-plugin-pwa': { version: '2.0.0', dependencies: { 'workbox-build': '^7.4.1' } },
  'node_modules/workbox-build': { version: '7.4.1', dependencies: { glob: '^11.0.1' } },
  'node_modules/glob': { version: '11.1.0', dependencies: { minimatch: '^10.1.1' } },
  'node_modules/minimatch': { version: '10.2.6' },
};

function report(url, severity = 'moderate') {
  return {
    auditReportVersion: 2,
    vulnerabilities: {
      minimatch: {
        severity,
        nodes: ['node_modules/minimatch'],
        via: [{ name: 'minimatch', severity, url: `https://github.com/advisories/${url}` }],
      },
    },
    metadata: {
      vulnerabilities: {
        total: 1,
        high: Number(severity === 'high'),
        critical: Number(severity === 'critical'),
      },
    },
  };
}

describe('gate npm audit', () => {
  const known = 'GHSA-c859-jr93-m5j4';
  it('accetta solo il rilievo moderato nella catena autorizzata', () => {
    expect(evaluateAudit(report(known), packages)).toEqual({
      tolerated: ['minimatch'],
      blocking: [],
    });
    const changed = structuredClone(packages);
    changed['node_modules/other'] = { dependencies: { minimatch: '*' } };
    expect(evaluateAudit(report(known), changed).blocking).toEqual(['minimatch']);
    changed['node_modules/other/node_modules/minimatch'] = { version: '5.1.9' };
    expect(evaluateAudit(report(known), changed).blocking).toEqual([]);
    changed[''].dependencies = { minimatch: '10.2.6' };
    expect(evaluateAudit(report(known), changed).blocking).toEqual(['minimatch']);
    delete changed[''].dependencies;
    changed['node_modules/minimatch'].version = '10.2.7';
    expect(evaluateAudit(report(known), changed).blocking).toEqual(['minimatch']);
  });

  it.each(['moderate', 'high', 'critical'])(
    'blocca un advisory nuovo o severità %s non accettata',
    (severity) => {
      const id = severity === 'moderate' ? 'GHSA-newx-newx-newx' : known;
      expect(evaluateAudit(report(id, severity), packages).blocking).toEqual(['minimatch']);
    },
  );

  it('rifiuta un report incompleto', () => {
    expect(() => evaluateAudit({ error: {} }, packages)).toThrow('non valido');
  });
});
