import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const accepted = {
  'vite-plugin-pwa': { version: '2.0.0', transitive: ['workbox-build'] },
  'workbox-build': { version: '7.4.1', transitive: ['glob'] },
  glob: {
    version: '11.1.0',
    transitive: ['minimatch'],
    advisories: ['GHSA-3g3m-2fjr-6pw4'],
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

function isAccepted(name, finding, packages, findings) {
  const approval = Object.hasOwn(accepted, name) ? accepted[name] : undefined;
  const path = `node_modules/${name}`;
  const root = packages[''];
  const isDirect = root?.dependencies?.[name] || root?.optionalDependencies?.[name];
  if (
    !approval ||
    finding?.severity !== 'moderate' ||
    finding.nodes?.length !== 1 ||
    finding.nodes[0] !== path ||
    isDirect ||
    !Array.isArray(finding.via) ||
    finding.via.length === 0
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
    if (
      parents.length !== 1 ||
      parents[0] !== `node_modules/${expectedParent}` ||
      root?.devDependencies?.[name] ||
      root?.peerDependencies?.[name]
    )
      return false;
  } else if (parents.length !== 0 || packages['']?.devDependencies?.[name] !== approval.version)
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
  if (
    report?.auditReportVersion !== 2 ||
    !findings ||
    typeof findings !== 'object' ||
    Array.isArray(findings) ||
    !totals ||
    totals.total !== Object.keys(findings).length
  ) {
    throw new Error('npm audit ha restituito un report incompleto o non valido');
  }
  if (totals.high > 0 || totals.critical > 0) {
    // The individual findings are printed below, even when the summary blocks.
    return { blocking: Object.keys(findings), tolerated: [] };
  }
  const tolerated = [];
  const blocking = [];
  const approvedVersions = Object.entries(accepted).every(
    ([name, approval]) => packages?.[`node_modules/${name}`]?.version === approval.version,
  );
  for (const [name, finding] of Object.entries(findings)) {
    const result =
      approvedVersions && isAccepted(name, finding, packages, findings) ? tolerated : blocking;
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
