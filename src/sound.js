import { DURATION, PARKED } from './routes.js';
import { harbourSound, listening } from './bay/soundscape.js';

// One audio clock controls both the camera and the score. Suspending it freezes both.
export function soundtrack(route, onEnd) {
  const { id, arrival = 'end', endless, railAt } = route;
  const ctx = new AudioContext({ sampleRate: 32000 });
  const output = ctx.createGain(),
    voice = ctx.createGain(),
    musicBus = ctx.createGain(),
    atmosphere = ctx.createGain();
  voice.connect(output);
  musicBus.connect(output);
  atmosphere.gain.value = 0;
  atmosphere.connect(output);
  output.connect(ctx.destination);
  let epoch = 0,
    lines = [],
    selected = false,
    muted = false,
    pausedAt = null,
    closed = false,
    mode = 'music',
    screenOff = false,
    bank = null,
    wheelCue,
    field,
    beat,
    fade;
  const volume = () => (muted || pausedAt !== null || closed ? 0 : 1);
  function level(bus, value, smooth = 0.009) {
    const t = ctx.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setTargetAtTime(value, t, smooth);
  }
  async function decode(file) {
    const response = await fetch('assets/' + file + '.mp3');
    if (!response.ok) throw new Error(file);
    return ctx.decodeAudioData(await response.arrayBuffer());
  }
  function play(buffer, destination, at, duration) {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(destination);
    if (duration === Infinity) {
      // The final chord and the opening share a key. Fold the lead-in under its ringing tail once.
      const overlap = Math.round(buffer.sampleRate * 9);
      for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
        const data = buffer.getChannelData(channel);
        for (let i = 0; i < overlap; i++) {
          const tail = data.length - overlap + i;
          data[tail] = data[tail] * Math.cos(((i / overlap) * Math.PI) / 2) + data[i];
        }
      }
      source.loop = true;
      source.loopStart = overlap / buffer.sampleRate;
      source.start(epoch + at);
    } else source.start(epoch + at, 0, duration);
    return source;
  }
  const time = () =>
    Math.min(endless ? Infinity : DURATION, Math.max(0, (pausedAt ?? ctx.currentTime) - epoch));
  // A change during a line can silence it. Enabling speech waits for the next full line.
  function narrate(enabled) {
    selected = enabled;
    level(voice, enabled ? 0.46 : 0);
    for (const cue of lines) {
      if (!cue.source && selected && cue.buffer && cue.at >= time()) {
        const length = Math.min(cue.buffer.duration, 15);
        const envelope = ctx.createGain();
        envelope.connect(voice);
        const end = epoch + cue.at + length;
        envelope.gain.setValueAtTime(1, end - Math.min(0.12, length));
        envelope.gain.linearRampToValueAtTime(0, end);
        cue.source = play(cue.buffer, envelope, cue.at, length);
      } else if (cue.source && !enabled) {
        cue.source.stop(ctx.currentTime + 0.05);
        cue.source = null;
      }
    }
  }
  function hear(tone, seconds = time()) {
    if (!closed && field && mode !== 'music') field(tone ?? listening(route, seconds), seconds);
  }
  function mix(choice, only = screenOff, opening = false) {
    if (closed) return;
    mode = choice;
    screenOff = only;
    clearInterval(beat);
    if (!epoch) return;
    if (mode !== 'music' && bank && !field) {
      field = harbourSound(ctx, bank, atmosphere, epoch, endless);
      if (wheelCue && time() <= railAt) play(wheelCue, atmosphere, railAt, wheelCue.duration);
    }
    const scoreLevel = mode === 'music' || !field ? 1 : mode === 'blend' ? 0.74 : 0;
    if (opening) musicBus.gain.value = scoreLevel;
    else level(musicBus, scoreLevel, 0.225);
    level(atmosphere, mode === 'music' ? 0 : mode === 'blend' ? 0.31 : 0.69, 0.225);
    if (field && mode !== 'music' && screenOff) {
      hear();
      beat = setInterval(() => hear(), 223);
    }
  }
  return {
    time,
    narrate,
    mix,
    hear,
    get spatial() {
      return mode !== 'music' && !!field;
    },
    async prepare() {
      const local = (name) => decode('personal/' + name).catch(() => null);
      const evening =
        ['sunset', 'beacon', 'aurora', 'cinema', 'dive', 'depot', 'rain'].includes(id) ||
        (endless && route.visit % 2 === 1);
      const [music, start, end, wheels, coast] = await Promise.all([
        decode(evening ? 'audio/lamplight' : 'audio/music'),
        local(route.departure ?? id),
        endless ? null : local(arrival),
        railAt == null ? null : decode('audio/wheels'),
        decode('audio/bay').catch(() => null),
        ctx.resume()
      ]);
      if (closed) return;
      return function startTrip() {
        epoch = ctx.currentTime + 0.075;
        output.gain.value = volume();
        bank = coast;
        wheelCue = wheels;
        const score = play(music, musicBus, 0, endless ? Infinity : DURATION);
        mix(mode, screenOff, true);
        score.onended = () => {
          if (!closed) onEnd();
        };
        lines = [
          { at: 3, buffer: start },
          { at: PARKED + 2, buffer: end }
        ];
        narrate(selected);
      };
    },
    mute(value) {
      muted = value;
      level(output, volume());
    },
    pause(value) {
      // Keep every paused view at the same instant while the music fades for 45 ms.
      pausedAt = value ? ctx.currentTime : null;
      clearTimeout(fade);
      level(output, volume());
      if (value) fade = setTimeout(() => ctx.suspend(), 45);
      else ctx.resume();
    },
    close() {
      if (closed) return;
      closed = true;
      clearInterval(beat);
      clearTimeout(fade);
      level(output, 0);
      if (ctx.state === 'suspended') ctx.close();
      else setTimeout(() => ctx.close(), 55);
    }
  };
}
