import test from 'node:test';
import assert from 'node:assert/strict';
import { buildScenario, scenarioFromSearch, scenarioSearch } from '../lib/workflow-scenarios.mjs';

const osVariants = [['windows','wsl'],['macos','arm64'],['macos','x64'],['linux','ubuntu'],['linux','fedora'],['linux','arch']];
const ais = ['opencode','claude','codex'];
const sources = ['own','freellmapi'];
const methods = ['desktop','docker'];
const reds = ['native','docker','none'];

test('every workflow scenario combination is coherent', () => {
  let count = 0;
  for (const [os, variant] of osVariants) for (const ai of ais) for (const source of sources) for (const freeMethod of methods) for (const redRoute of reds) {
    count++;
    const s = buildScenario({ os, variant, ai, source, freeMethod, redRoute });
    const ids = s.steps.map((x) => x.id);
    const all = s.steps.map((x) => `${x.code}\n${x.advanced}`).join('\n');
    assert.equal(s.os, os); assert.equal(s.variant, variant); assert.equal(s.ai, ai);
    assert.ok(ids.includes('prepare') && ids.includes('installAi') && ids.includes('projectZero'));
    if (source === 'own') {
      assert.ok(ids.includes('ownAccount'));
      assert.ok(!ids.some((id) => id.startsWith('free')), `${os}/${ai}/own leaked FreeLLMAPI steps`);
      assert.ok(!all.includes('setup-opencode') && !all.includes('setup-claude') && !all.includes('setup-codex'));
    } else {
      assert.ok(ids.includes('freeDownload') && ids.includes('freeFirstSetup') && ids.includes('freeConnect') && ids.includes('freeVerify'));
      assert.ok(all.includes(`setup-${ai}`), `${ai} setup missing`);
      assert.ok(all.includes('YOUR_UNIFIED_KEY'));
      assert.equal(s.port, freeMethod === 'desktop' ? 31415 : 3001);
      assert.ok(all.includes(String(s.port)));
      for (const other of ais.filter((x) => x !== ai)) assert.ok(!all.includes(`setup-${other}`), `stale setup-${other}`);
    }
    if (redRoute === 'none') {
      assert.ok(ids.includes('noRed'));
      assert.ok(!all.includes('RedteamAgent/v0.1.1/install.sh'));
    } else {
      assert.ok(ids.includes('redInstall') && ids.includes('redRun'));
      assert.ok(all.includes(`install.sh) ${redRoute === 'docker' ? 'docker' : ai}`));
    }
    if (os === 'windows') {
      assert.equal(s.terminal, 'Ubuntu (WSL2)');
      assert.ok(all.includes('wsl --install -d Ubuntu'));
      assert.ok(all.includes('not PowerShell'));
    }
    if (os === 'macos') assert.ok(all.includes(variant) || source === 'own' || freeMethod === 'docker');
    if (os === 'linux' && variant === 'fedora') assert.ok(!all.includes('sudo apt install -y curl git'));
    if (os === 'linux' && variant === 'arch') assert.ok(all.includes('pacman'));
  }
  assert.equal(count, 216);
});

test('scenario URL round-trips', () => {
  const input = { os:'macos', variant:'x64', ai:'codex', source:'freellmapi', freeMethod:'desktop', redRoute:'docker' };
  assert.deepEqual(scenarioFromSearch(scenarioSearch(input)), input);
});
