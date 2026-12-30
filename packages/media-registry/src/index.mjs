const MEDIA_KINDS = ['audio', 'video', 'image', 'font'];

export function createMediaAsset(input = {}) {
  if (!input.id || !input.path || !MEDIA_KINDS.includes(input.kind)) throw new TypeError('Media asset needs id, path and a supported kind');
  return Object.freeze({id: input.id, path: input.path, kind: input.kind, ...(input.mime ? {mime: input.mime} : {}), ...(input.durationInFrames !== undefined ? {durationInFrames: input.durationInFrames} : {})});
}

export function createCaptionTrack(input = {}) {
  if (!input.id || !Array.isArray(input.cues)) throw new TypeError('Caption track needs an id and cues');
  const cues = input.cues.map((cue, index) => {
    if (!Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.end < cue.start || typeof cue.text !== 'string') throw new TypeError(`Invalid caption cue at index ${index}`);
    return {id: cue.id ?? `cue-${index + 1}`, start: cue.start, end: cue.end, text: cue.text};
  });
  return Object.freeze({id: input.id, language: input.language ?? 'en', cues});
}

export function parseSrt(input, id = 'captions', language = 'en') {
  const cues = input.trim().split(/\n\s*\n/).filter(Boolean).map((block, index) => {
    const lines = block.split(/\r?\n/);
    const timing = lines.find((line) => line.includes('-->'));
    if (!timing) throw new TypeError(`Missing SRT timing at block ${index + 1}`);
    const [start, end] = timing.split('-->').map((value) => parseSrtTime(value.trim()));
    return {id: lines[0]?.trim() || `cue-${index + 1}`, start, end, text: lines.slice(lines.indexOf(timing) + 1).join('\n')};
  });
  return createCaptionTrack({id, language, cues});
}

function parseSrtTime(value) {
  const match = value.match(/^(\d+):(\d{2}):(\d{2}),(\d{3})$/);
  if (!match) throw new TypeError(`Invalid SRT time: ${value}`);
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]) + Number(match[4]) / 1000;
}
