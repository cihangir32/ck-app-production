// node publish.test.mjs
import assert from 'node:assert/strict';
import { addVersion } from './publish.mjs';

const source = () => ({ apps: [{ name: 'KTS', versions: [{ version: '1.4' }] }] });
const entry = { version: '1.5', date: 'd', localizedDescription: 'x', downloadURL: 'u', size: 3 };
const out = addVersion(source(), 'kts', entry);
assert.equal(out.apps[0].versions[0].version, '1.5');
assert.equal(out.apps[0].versions.length, 2);
assert.equal(out.apps[0].downloadURL, 'u');
assert.throws(() => addVersion(source(), 'KTS', { ...entry, version: '1.4' }), /staat er al in/);
assert.throws(() => addVersion(source(), 'Nope', entry), /Onbekende app/);
console.log('ok');
