import { DURATION, PARKED } from './routes.js';

// One audio clock controls both the camera and the score. Suspending it freezes both.
export function soundtrack({ id, arrival = 'end', endless, railAt }, onEnd) {
  const ctx = new AudioContext({ sampleRate: 32000 });
  const output = ctx.createGain(),
    voice = ctx.createGain();
  voice.connect(output);
  output.connect(ctx.destination);
  let epoch = 0,
    lines = [],
    selected = false,
    muted = false,
    pausedAt = null,
    closed = false,
    fade;
  const volume = () => (muted || pausedAt !== null || closed ? 0 : 1);
  function level(bus, value) {
    const t = ctx.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setTargetAtTime(value, t, 0.009);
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
  return {
    time,
    narrate,
    async prepare() {
      const local = (name) => decode('personal/' + name).catch(() => null);
      const [music, start, end, wheels] = await Promise.all([
        decode('audio/music'),
        local(id),
        endless ? null : local(arrival),
        railAt == null ? null : decode('audio/wheels'),
        ctx.resume()
      ]);
      if (closed) return;
      return function startTrip() {
        epoch = ctx.currentTime + 0.075;
        output.gain.value = volume();
        const score = play(music, output, 0, endless ? Infinity : DURATION);
        if (wheels) play(wheels, output, railAt, wheels.duration);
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
      clearTimeout(fade);
      level(output, 0);
      if (ctx.state === 'suspended') ctx.close();
      else setTimeout(() => ctx.close(), 55);
    }
  };
}
