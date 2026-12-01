import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

const [fixtureDir, harnessDir, receiptFile] = process.argv.slice(2);
if (!fixtureDir || !harnessDir || !receiptFile) {
  throw new Error('Usage: node run.mjs <fixture-directory> <built-harness-checkout> <receipt.json>');
}
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));
const fixture = resolve(fixtureDir);
const harness = resolve(harnessDir);
const manifest = readJson(join(fixture, 'package.json'));
const lockBytes = readFileSync(join(fixture, 'package-lock.json'));
const lock = JSON.parse(lockBytes);
const entries = Object.entries(manifest.dependencies ?? {});
if (entries.length !== 1) throw new Error('Declare exactly one released npm package under dependencies.');
const [[name, version]] = entries;
const locked = lock.packages?.['node_modules/' + name];
if (locked?.version !== version || !locked.integrity?.startsWith('sha512-') ||
    new URL(locked.resolved).origin !== 'https://registry.npmjs.org') {
  throw new Error('Pin an exact version from registry.npmjs.org with sha512 in the lockfile.');
}
const installedRoot = realpathSync(join(fixture, 'node_modules', name));
const installed = readJson(join(installedRoot, 'package.json'));
if (installed.name !== name || installed.version !== version) throw new Error('Installed package differs from the release pin.');
const bin = manifest.rackCheck?.bin;
const bins = typeof installed.bin === 'string' ? { [name.split('/').pop()]: installed.bin } : installed.bin;
if (!bin || !Object.hasOwn(bins ?? {}, bin)) throw new Error('rackCheck.bin must name an installed package binary.');
const executable = realpathSync(resolve(installedRoot, bins[bin]));
const binPath = relative(installedRoot, executable);
if (isAbsolute(binPath) || binPath === '..' || binPath.startsWith('..' + sep)) throw new Error('Package binary resolves outside its installation.');

const source = join(fixture, 'suite.json');
const suite = readJson(source);
if ('target' in suite) throw new Error('The Rack check supplies the installed package as the target.');
if (!suite.contracts?.some(contract => contract.tool && (contract.assert?.golden || contract.assert?.result_schema))) {
  throw new Error('Include a tool call with an expected workflow result (golden or result_schema).');
}
// Include every expected schema and golden used by the fixture in the receipt.
const evidenceFiles = new Set(['suite.json']);
for (const contract of suite.contracts) {
  const { golden, result_schema } = contract.assert ?? {};
  if (golden) evidenceFiles.add(typeof golden === 'string' ? golden : golden.path);
  if (result_schema) evidenceFiles.add(result_schema);
  for (const file of Object.values(contract.input_schema ?? {})) evidenceFiles.add(file);
}
const inputsDigest = createHash('sha256');
for (const file of [...evidenceFiles].sort()) {
  inputsDigest.update(JSON.stringify([file, readJson(resolve(fixture, file))]) + '\n');
}
const harnessCommit = execFileSync('git', ['-C', harness, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const sdk = readJson(join(harness, 'node_modules/@modelcontextprotocol/client/package.json')).version;
const scratch = mkdtempSync(join(tmpdir(), 'mcprack-check-'));
try {
  const tempSuite = join(scratch, 'suite.json');
  writeFileSync(tempSuite, JSON.stringify({
    ...suite, target: { transport: 'stdio', command: [process.execPath, executable], cwd: scratch },
  }));
  // The target inherits only the MCP client's ordinary startup environment.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) =>
    ['PATH', 'SYSTEMROOT', 'WINDIR', 'TMP', 'TEMP', 'TMPDIR', 'LANG'].includes(key.toUpperCase())));
  const run = spawnSync(process.execPath, [join(harness, 'dist/src/cli.js'), tempSuite, '--base-dir', fixture, '--json'], {
    env, encoding: 'utf8', timeout: 120_000, maxBuffer: 8 * 1024 * 1024,
  });
  if (run.error) throw run.error;
  if (run.status !== 0 && run.status !== 1) throw new Error('Harness could not run: ' + (run.stderr || run.signal || run.status));
  const result = JSON.parse(run.stdout);
  if (result.passed !== (run.status === 0)) throw new Error('Inconsistent harness result and exit code.');
  // The raw harness report can include local paths, inputs or server output.
  const receipt = {
    checkedAt: new Date().toISOString(),
    package: { name, version, bin, tarball: locked.resolved, integrity: locked.integrity },
    fixtureSha256: inputsDigest.digest('hex'),
    lockfileSha256: createHash('sha256').update(lockBytes).digest('hex'),
    client: { name: 'mcp-eval-harness', revision: harnessCommit, sdk, node: process.version, platform: process.platform },
    workflowRun: process.env.GITHUB_ACTIONS === 'true'
      ? process.env.GITHUB_SERVER_URL + '/' + process.env.GITHUB_REPOSITORY + '/actions/runs/' + process.env.GITHUB_RUN_ID
      : null,
    suite: result.suite,
    passed: result.passed,
    contracts: result.contracts.map(({ name, passed, checks }) => ({
      name, passed, checks: checks.map(({ check, passed }) => ({ check, passed })),
    })),
  };
  writeFileSync(receiptFile, JSON.stringify(receipt, null, 2) + '\n');
  for (const contract of receipt.contracts) console.log((contract.passed ? 'PASS' : 'FAIL') + ' ' + contract.name);
  process.exitCode = run.status;
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
