// Puts a new version of an app in this source (apps.json, for Flare Store / AltStore / SideStore):
// the IPA goes up as a GitHub Release named <App>-<version> with <App>-<version>.ipa, and apps.json
// gets the version on top. The version must be the one inside the app (CFBundleShortVersionString),
// otherwise the store keeps offering an update.
//   node publish.mjs --app KTS --ipa C:\path\KTS.ipa --version 1.5 [--build 27] [--notes-file notes.txt]
// The build/Telegram scripts of KTS, Aramat, GymMaat and Magister Takibi call this after a successful send.
import { copyFileSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const REPO = 'cihangir32/ck-app-production';
const here = dirname(fileURLToPath(import.meta.url));

/** apps.json with this version on top of the app (also in the old top-level fields some stores read). */
export function addVersion(source, appName, entry) {
  const app = source.apps.find((a) => a.name.toLowerCase() === appName.toLowerCase());
  if (!app) throw new Error(`Onbekende app "${appName}" in apps.json`);
  if (app.versions.some((v) => v.version === entry.version)) throw new Error(`${app.name} ${entry.version} staat er al in`);
  app.versions = [entry, ...app.versions];
  Object.assign(app, { version: entry.version, versionDate: entry.date, versionDescription: entry.localizedDescription, downloadURL: entry.downloadURL, size: entry.size });
  return source;
}

function main() {
  const arg = (name) => {
    const i = process.argv.indexOf(`--${name}`);
    return i > 0 ? process.argv[i + 1] : undefined;
  };
  const app = arg('app');
  const ipa = arg('ipa');
  const version = arg('version');
  if (!app || !ipa || !/^\d+(\.\d+)+$/.test(version ?? '')) throw new Error('Gebruik: --app <naam> --ipa <pad> --version <1.5>');
  const notes = arg('notes-file') ? readFileSync(arg('notes-file'), 'utf8').trim() : '';
  const file = 'apps.json';
  const git = (...a) => execFileSync('git', ['-C', here, ...a], { stdio: 'inherit' });
  git('pull', '-q', '--rebase'); // the newest apps.json, before it is changed
  const source = JSON.parse(readFileSync(join(here, file), 'utf8'));
  const name = source.apps.find((a) => a.name.toLowerCase() === app.toLowerCase())?.name ?? app;
  const tag = `${name.replace(/\s+/g, '')}-${version}`; // MagisterTakibi-2.0.6: no spaces in a tag or file name
  const entry = {
    version,
    buildVersion: arg('build') ?? version, // GymMaat: CFBundleVersion is the CI run number
    date: new Date().toISOString(),
    localizedDescription: notes || `${name} ${version}`,
    downloadURL: `https://github.com/${REPO}/releases/download/${tag}/${tag}.ipa`,
    size: statSync(ipa).size
  };
  addVersion(source, name, entry); // throws before anything is uploaded

  const dir = mkdtempSync(join(tmpdir(), 'ck-app-production-'));
  try {
    const asset = join(dir, `${tag}.ipa`);
    copyFileSync(ipa, asset);
    const notesFile = join(dir, 'notes.txt');
    writeFileSync(notesFile, entry.localizedDescription);
    execFileSync('gh', ['release', 'create', tag, asset, '-R', REPO, '--title', `${name} ${version}`, '--notes-file', notesFile], { stdio: 'inherit' });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  writeFileSync(join(here, file), JSON.stringify(source, null, 2) + '\n');
  git('add', file);
  git('commit', '-q', '-m', `${name} ${version}`);
  git('push', '-q');
  console.log(`Bron: ${name} ${version} staat erin (${entry.downloadURL})`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    main();
  } catch (error) {
    console.error(`Bron: niet gelukt: ${error.message}`);
    process.exit(1);
  }
}
