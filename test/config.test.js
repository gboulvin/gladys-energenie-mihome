import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the credentials and coerces the interval', () => {
  const config = normalizeConfig({
    username: ' me@example.com ',
    api_key: ' abc ',
    poll_frequency: '300',
  });
  assert.equal(config.username, 'me@example.com');
  assert.equal(config.api_key, 'abc');
  assert.equal(config.poll_frequency, 300);
});

test('normalizeConfig falls back to the default interval on garbage', () => {
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 60);
});
