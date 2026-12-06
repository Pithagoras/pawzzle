import { describe, expect, it } from 'vitest';
import { evaluateAudit } from '../../scripts/audit-dependencies.js';

const packages = {
  '': { devDependencies: { 'vite-plugin-pwa': '2.0.0' } },
  'node_modules/vite-plugin-pwa': {
    version: '2.0.0',
    dev: true,
    dependencies: { 'workbox-build': '^7.4.1' },
  },
  'node_modules/workbox-build': { version: '7.4.1', dev: true, dependencies: { glob: '^11.0.1' } },
  'node_modules/glob': { version: '11.1.0', dev: true, dependencies: { minimatch: '^10.1.1' } },
  'node_modules/minimatch': { version: '10.2.6', dev: true },
};

function report(url, severity = 'moderate', name = 'minimatch') {
  return {
    auditReportVersion: 2,
    vulnerabilities: {
      [name]: {
        severity,
        nodes: [`node_modules/${name}`],
        via: [{ name, severity, url: `https://github.com/advisories/${url}` }],
      },
    },
    metadata: {
      vulnerabilities: {
        total: 1,
        info: 0,
        low: 0,
        moderate: Number(severity === 'moderate'),
        high: Number(severity === 'high'),
        critical: Number(severity === 'critical'),
      },
    },
  };
}

describe('gate npm audit', () => {
  const known = 'GHSA-c859-jr93-m5j4';
  const globAdvisory = 'GHSA-c6wh-w8c3-cv3g';

  it.each([
    [globAdvisory, 'glob'],
    ['GHSA-3g3m-2fjr-6pw4', 'glob'],
    ['GHSA-g3hv-75wg-m249', 'minimatch'],
    [known, 'minimatch'],
  ])('accetta %s sul pacchetto %s approvato', (id, name) => {
    expect(evaluateAudit(report(id, 'moderate', name), packages)).toEqual({
      tolerated: [name],
      blocking: [],
    });
  });

  it.each([
    ['versione', (lock) => (lock['node_modules/glob'].version = '11.1.1')],
    ['catena', (lock) => delete lock['node_modules/vite-plugin-pwa'].dependencies],
    [
      'copia aggiuntiva',
      (lock) => {
        lock['node_modules/other/node_modules/glob'] = { version: '11.1.0', dev: true };
      },
    ],
    ['produzione transitiva', (lock) => delete lock['node_modules/glob'].dev],
    ['produzione diretta', (lock) => (lock[''].dependencies = { glob: '11.1.0' })],
  ])('blocca il nuovo advisory con %s fuori perimetro', (_case, change) => {
    const changed = structuredClone(packages);
    change(changed);
    expect(evaluateAudit(report(globAdvisory, 'moderate', 'glob'), changed).blocking).toEqual([
      'glob',
    ]);
  });

  it.each(['moderate', 'high', 'critical'])(
    'blocca il rilievo glob non autorizzato di severità %s',
    (severity) => {
      const id = severity === 'moderate' ? 'GHSA-newx-newx-newx' : globAdvisory;
      expect(evaluateAudit(report(id, severity, 'glob'), packages).blocking).toEqual(['glob']);
    },
  );

  it('blocca un incremento di severità nella causa anche a fronte di un riepilogo moderato', () => {
    const audit = report(globAdvisory, 'moderate', 'glob');
    audit.vulnerabilities.glob.via[0].severity = 'high';
    expect(evaluateAudit(audit, packages).blocking).toEqual(['glob']);
  });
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
    const audit = report(globAdvisory, 'moderate', 'glob');
    delete audit.metadata.vulnerabilities.critical;
    expect(() => evaluateAudit(audit, packages)).toThrow('non valido');
    audit.metadata.vulnerabilities.critical = 0;
    audit.vulnerabilities.glob.via = null;
    expect(() => evaluateAudit(audit, packages)).toThrow('non valido');
  });
});
