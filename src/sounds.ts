// Original, short interface effects. No music, recordings or third-party game audio.
let context: AudioContext | null = null,
  enabled = false,
  previous = 0;
const activeVoices = new Set<() => void>();
function audioUnavailable() {
  setSoundEnabled(false);
  dispatchEvent(new Event("gt:audio-unavailable"));
}
export function setSoundEnabled(value: boolean) {
  enabled = value;
  if (!value) {
    activeVoices.forEach((stop) => stop());
    activeVoices.clear();
    void context?.suspend();
  }
}
export function playSound(kind: "tap" | "hit" | "open" = "tap") {
  if (!enabled || document.hidden || performance.now() - previous < 65) return;
  previous = performance.now();
  try {
    context ??= new AudioContext();
    void context.resume().catch(audioUnavailable);
    const now = context.currentTime,
      gain = context.createGain();
    gain.connect(context.destination);
    gain.gain.setValueAtTime(kind === "hit" ? 0.045 : 0.022, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    const oscillator = context.createOscillator();
    oscillator.type = kind === "hit" ? "triangle" : "sine";
    oscillator.frequency.setValueAtTime(
      kind === "hit" ? 160 : kind === "open" ? 740 : 520,
      now,
    );
    oscillator.frequency.exponentialRampToValueAtTime(
      kind === "hit" ? 55 : 300,
      now + 0.09,
    );
    oscillator.connect(gain);
    oscillator.start(now);
    oscillator.stop(now + 0.13);
    const stop = () => {
      try {
        oscillator.stop();
      } catch {}
      oscillator.disconnect();
      gain.disconnect();
    };
    activeVoices.add(stop);
    oscillator.onended = () => {
      activeVoices.delete(stop);
      oscillator.disconnect();
      gain.disconnect();
    };
    if (kind === "hit") {
      const buffer = context.createBuffer(
          1,
          Math.floor(context.sampleRate * 0.065),
          context.sampleRate,
        ),
        samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++)
        samples[i] =
          (Math.random() * 2 - 1) * Math.pow(1 - i / samples.length, 3);
      const source = context.createBufferSource(),
        filter = context.createBiquadFilter(),
        noiseGain = context.createGain();
      source.buffer = buffer;
      filter.type = "lowpass";
      filter.frequency.value = 1700;
      noiseGain.gain.value = 0.028;
      source.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(context.destination);
      const stopNoise = () => {
        try {
          source.stop();
        } catch {}
        source.disconnect();
        filter.disconnect();
        noiseGain.disconnect();
      };
      activeVoices.add(stopNoise);
      source.onended = () => {
        activeVoices.delete(stopNoise);
        stopNoise();
      };
      source.start(now);
      source.stop(now + 0.07);
    }
  } catch {
    audioUnavailable();
    /* Audio availability never affects controls. */
  }
}
