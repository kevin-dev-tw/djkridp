import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; return this; },
    end() { return this; }
  };
}

test('index.html has valid Schema.org JSON-LD graph with Person, WebSite, MusicAlbum, and VideoObjects', () => {
  const html = readText('index.html');
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match, 'JSON-LD script tag should exist in index.html');
  const data = JSON.parse(match[1]);
  assert.ok(Array.isArray(data['@graph']), '@graph should be an array');

  const types = data['@graph'].map(item => item['@type']);
  assert.ok(types.includes('Person'));
  assert.ok(types.includes('WebSite'));
  assert.ok(types.includes('MusicAlbum'));
  assert.equal(types.filter(t => t === 'VideoObject').length, 2);

  const rawJson = JSON.stringify(data);
  assert.match(rawJson, /szBYnHvYUxY/);
  assert.match(rawJson, /i0Gzhd-E_rs/);
});

test('src/i18n.tsx has matching de and en translation keys', () => {
  const src = readText('src/i18n.tsx');
  const extractKeys = block => [...block.matchAll(/^\s*'([^']+)':/gm)].map(m => m[1]);
  const deMatch = src.match(/de:\s*\{([\s\S]*?)\n\s*\},\s*\n\s*en:/);
  const enMatch = src.match(/en:\s*\{([\s\S]*?)\n\s*\}\s*\n\};/);
  assert.ok(deMatch && enMatch, 'de and en translation blocks should parse');

  const deKeys = extractKeys(deMatch[1]);
  const enKeys = extractKeys(enMatch[1]);
  assert.deepEqual(deKeys, enKeys);
});

test('public metadata files exist and llms.txt references both YouTube videos', () => {
  for (const file of ['public/404.html', 'public/llms.txt', 'public/robots.txt', 'public/sitemap.xml', 'public/sw.js']) {
    const full = path.join(ROOT, file);
    assert.ok(fs.existsSync(full), `${file} should exist`);
    assert.ok(fs.statSync(full).size > 0, `${file} should not be empty`);
  }
  const llms = readText('public/llms.txt');
  assert.match(llms, /szBYnHvYUxY/);
  assert.match(llms, /i0Gzhd-E_rs/);
});

test('API handlers enforce HTTP methods and expose fetchSchedule', async () => {
  const chatHandler = require(path.join(ROOT, 'api/chat.js'));
  const scheduleHandler = require(path.join(ROOT, 'api/twitch-schedule.js'));

  assert.equal(typeof chatHandler, 'function');
  assert.equal(typeof scheduleHandler, 'function');
  assert.equal(typeof scheduleHandler.fetchSchedule, 'function');

  const resChat = createMockRes();
  await chatHandler({ method: 'GET' }, resChat);
  assert.equal(resChat.statusCode, 405);

  const resSchedule = createMockRes();
  await scheduleHandler({ method: 'POST' }, resSchedule);
  assert.equal(resSchedule.statusCode, 405);
});

test('December 1-25 xmas season theme hooks and CSS tokens are present', () => {
  const html = readText('index.html');
  assert.match(html, /getMonth\(\)\s*===\s*11/);
  assert.match(html, /getDate\(\)\s*<=\s*25/);
  assert.match(html, /data-season.*xmas/);

  const vars = readText('css/variables.css');
  assert.match(vars, /html\[data-season="xmas"\]/);
  assert.match(vars, /html\[data-season="xmas"\]\[data-theme="light"\]/);
  assert.match(vars, /--fairy-1/);

  const hero = readText('src/components/Hero.tsx');
  assert.match(hero, /FairyLights/);
  const heroCss = readText('css/components/hero.css');
  assert.match(heroCss, /\.fairy-lights/);

  const chatApi = readText('api/chat.js');
  assert.match(chatApi, /season === 'xmas'/);
});
