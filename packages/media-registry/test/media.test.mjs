import assert from 'node:assert/strict';
import test from 'node:test';
import {createCaptionTrack, createMediaAsset, parseSrt} from '../src/index.mjs';

test('normalizes local media assets and caption tracks', () => {
  assert.equal(createMediaAsset({id: 'voice', path: 'assets/voice.wav', kind: 'audio'}).kind, 'audio');
  assert.equal(createCaptionTrack({id: 'en', cues: [{start: 0, end: 1.2, text: 'Hello'}]}).cues[0].text, 'Hello');
});

test('parses SRT timing into seconds', () => {
  const track = parseSrt('1\n00:00:01,250 --> 00:00:03,000\nOpenMotion\n', 'en', 'en');
  assert.equal(track.cues[0].start, 1.25);
  assert.equal(track.cues[0].end, 3);
});

test('rejects invalid media and cues', () => {
  assert.throws(() => createMediaAsset({id: 'x', path: 'x', kind: 'unknown'}), /supported kind/);
  assert.throws(() => createCaptionTrack({id: 'x', cues: [{start: 2, end: 1, text: 'bad'}]}), /Invalid caption/);
});
