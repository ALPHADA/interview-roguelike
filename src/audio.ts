let ctx: AudioContext | undefined;
export function sound(
  kind: "pen" | "stamp" | "chime" | "paper" | "ring" | "door",
) {
  if (localStorage.getItem("mute") === "yes" || !window.AudioContext) return;
  const c = (ctx ??= new AudioContext());
  if (c.state === "suspended") void c.resume();
  const t = c.currentTime;
  function tone(f: number, length: number, volume: number, delay = 0) {
    const o = c.createOscillator(),
      g = c.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(volume, t + delay);
    g.gain.exponentialRampToValueAtTime(0.0001, t + delay + length);
    o.connect(g).connect(c.destination);
    o.start(t + delay);
    o.stop(t + delay + length);
  }
  if (kind === "ring") {
    for (let i = 0; i < 6; i++) tone(i % 2 ? 932 : 740, 0.18, 0.055, i * 0.13);
    return;
  }
  if (kind === "door") {
    tone(115, 0.19, 0.21);
    tone(132, 0.22, 0.2, 0.21);
    return;
  }
  if (kind === "chime") {
    [440, 554, 660, 880].forEach((f, i) => tone(f, 0.8, 0.13, i * 0.11));
    return;
  }
  const stamp = kind === "stamp",
    pen = kind === "pen";
  const length = stamp ? 0.38 : pen ? 0.08 : 0.42;
  const buffer = c.createBuffer(
    1,
    Math.floor(c.sampleRate * length),
    c.sampleRate,
  );
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++)
    data[i] =
      (Math.random() * 2 - 1) *
      (pen || stamp
        ? Math.exp((-i / data.length) * 10)
        : Math.sin((i / data.length) * Math.PI) ** 3 * 0.09);
  const source = c.createBufferSource(),
    filter = c.createBiquadFilter();
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = stamp ? 400 : pen ? 3700 : 1300;
  source.connect(filter).connect(c.destination);
  source.start();
  if (stamp) {
    tone(78, 0.46, 0.55);
    tone(145, 0.24, 0.22);
  }
  if (pen) tone(750, 0.046, 0.06);
}
