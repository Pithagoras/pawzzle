import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const accepted = {
  'vite-plugin-pwa': { version: '2.0.0', transitive: ['workbox-build'] },
  'workbox-build': { version: '7.4.1', transitive: ['glob'] },
  glob: {
    version: '11.1.0',
    transitive: ['minimatch'],
    advisories: ['GHSA-3g3m-2fjr-6pw4', 'GHSA-c6wh-w8c3-cv3g'],
  },
  minimatch: {
    version: '10.2.6',
    advisories: ['GHSA-g3hv-75wg-m249', 'GHSA-c859-jr93-m5j4'],
  },
};

function dependencyPath(packages, parent, name) {
  const nested = `${parent}/node_modules/${name}`;
  if (packages[nested]) return nested;
  const ancestor = parent.lastIndexOf('/node_modules/');
  if (ancestor !== -1) return dependencyPath(packages, parent.slice(0, ancestor), name);
  return `node_modules/${name}`;
}

function hasApprovedInstallation(name, approval, packages) {
  const path = `node_modules/${name}`;
  const root = packages[''];
  if (
    packages[path]?.version !== approval.version ||
    packages[path]?.dev !== true ||
    root?.dependencies?.[name] ||
    root?.optionalDependencies?.[name] ||
    root?.peerDependencies?.[name] ||
    Object.entries(packages).some(
      ([key, entry]) =>
        key !== path &&
        key.endsWith(`/node_modules/${name}`) &&
        (name !== 'minimatch' || entry.version === approval.version),
    )
  )
    return false;

  const parents = Object.entries(packages)
    .filter(
      ([parent, entry]) =>
        parent &&
        (entry.dependencies?.[name] ||
          entry.optionalDependencies?.[name] ||
          entry.peerDependencies?.[name]) &&
        dependencyPath(packages, parent, name) === path,
    )
    .map(([path]) => path);
  const expectedParent = Object.keys(accepted).find((parent) =>
    accepted[parent].transitive?.includes(name),
  );
  if (expectedParent) {
    const parent = `node_modules/${expectedParent}`;
    return (
      parents.length === 1 &&
      parents[0] === parent &&
      Boolean(packages[parent].dependencies?.[name]) &&
      !root?.devDependencies?.[name]
    );
  }
  return parents.length === 0 && root?.devDependencies?.[name] === approval.version;
}

function isAccepted(name, finding, findings) {
  const approval = Object.hasOwn(accepted, name) ? accepted[name] : undefined;
  if (
    !approval ||
    finding.severity !== 'moderate' ||
    finding.nodes.length !== 1 ||
    finding.nodes[0] !== `node_modules/${name}`
  )
    return false;

  return finding.via.every((cause) => {
    if (typeof cause === 'string') {
      return approval.transitive?.includes(cause) && Object.hasOwn(findings, cause);
    }
    return (
      cause?.name === name &&
      cause.severity === 'moderate' &&
      approval.advisories?.some((id) => cause.url === `https://github.com/advisories/${id}`)
    );
  });
}

export function evaluateAudit(report, packages) {
  const findings = report?.vulnerabilities;
  const totals = report?.metadata?.vulnerabilities;
  const severities = ['info', 'low', 'moderate', 'high', 'critical'];
  if (
    report?.auditReportVersion !== 2 ||
    !findings ||
    typeof findings !== 'object' ||
    Array.isArray(findings) ||
    !totals ||
    totals.total !== Object.keys(findings).length ||
    severities.some(
      (severity) =>
        totals[severity] !==
        Object.values(findings).filter((entry) => entry?.severity === severity).length,
    ) ||
    severities.reduce((sum, severity) => sum + totals[severity], 0) !== totals.total ||
    Object.values(findings).some(
      (entry) =>
        !Array.isArray(entry?.nodes) ||
        !entry.nodes.length ||
        !entry.nodes.every((node) => typeof node === 'string') ||
        !Array.isArray(entry.via) ||
        !entry.via.length ||
        !entry.via.every(
          (cause) =>
            (typeof cause === 'string' && Object.hasOwn(findings, cause)) ||
            (typeof cause?.url === 'string' &&
              typeof cause.name === 'string' &&
              severities.includes(cause.severity)),
        ),
    )
  ) {
    throw new Error('npm audit ha restituito un report incompleto o non valido');
  }
  if (totals.high > 0 || totals.critical > 0) {
    // The individual findings are printed below, even when the summary blocks.
    return { blocking: Object.keys(findings), tolerated: [] };
  }
  const tolerated = [];
  const blocking = [];
  const approvedInstallation = Object.entries(accepted).every(([name, approval]) =>
    hasApprovedInstallation(name, approval, packages),
  );
  for (const [name, finding] of Object.entries(findings)) {
    const result =
      approvedInstallation && isAccepted(name, finding, findings) ? tolerated : blocking;
    result.push(name);
  }
  return { blocking, tolerated };
}

function main() {
  const npm = process.env.npm_execpath;
  if (!npm) throw new Error('Eseguire il controllo tramite npm run audit');
  const run = spawnSync(process.execPath, [npm, 'audit', '--json'], { encoding: 'utf8' });
  if (run.error) throw run.error;
  writeFileSync('audit-report.json', run.stdout);
  if (run.stderr) process.stderr.write(run.stderr);
  if (run.status !== 0 && run.status !== 1)
    throw new Error(`npm audit terminato con codice ${run.status}`);
  const report = JSON.parse(run.stdout);
  const { packages } = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  const { blocking, tolerated } = evaluateAudit(report, packages);
  if (run.status !== 0 && !blocking.length && !tolerated.length) {
    throw new Error('npm audit non riuscito');
  }
  for (const name of tolerated) console.log(`Accettata temporaneamente: ${name}`);
  for (const name of blocking) {
    const { severity, via } = report.vulnerabilities[name];
    console.error(
      `Da valutare: ${name} (${severity}) — ${via.map((cause) => cause.url ?? cause).join(', ')}`,
    );
  }
  if (blocking.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}
