(function () {
  let ctx = null;
  let activeNodes = [];
  let activeSound = null;
  let masterGain = null;
  let volume = 0.35;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = volume;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    return ctx;
  }

  function createNoiseBuffer(audioCtx, seconds) {
    const bufferSize = audioCtx.sampleRate * seconds;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.09;
    }
    return buffer;
  }

  function stopAmbient() {
    activeNodes.forEach((node) => {
      try {
        if (typeof node.stop === "function") node.stop();
        node.disconnect();
      } catch (_err) {
        // Node already stopped.
      }
    });
    activeNodes = [];
    activeSound = null;
  }

  function startRain(audioCtx) {
    const source = audioCtx.createBufferSource();
    source.buffer = createNoiseBuffer(audioCtx, 4);
    source.loop = true;

    const lowpass = audioCtx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 1150;

    const highpass = audioCtx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 260;

    const gain = audioCtx.createGain();
    gain.gain.value = 0.85;

    source.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(masterGain);
    source.start();
    activeNodes.push(source, highpass, lowpass, gain);
  }

  function startWind(audioCtx) {
    const source = audioCtx.createBufferSource();
    source.buffer = createNoiseBuffer(audioCtx, 5);
    source.loop = true;

    const bandpass = audioCtx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 340;
    bandpass.Q.value = 2.4;

    const lfo = audioCtx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.14;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 160;
    lfo.connect(lfoGain);
    lfoGain.connect(bandpass.frequency);

    const gain = audioCtx.createGain();
    gain.gain.value = 0.75;

    source.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(masterGain);

    source.start();
    lfo.start();
    activeNodes.push(source, bandpass, lfo, lfoGain, gain);
  }

  function startPad(audioCtx) {
    const freqs = [130.81, 196.0, 261.63, 329.63]; // Warm C major pad
    freqs.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1.5) * 4;

      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 700;

      const gain = audioCtx.createGain();
      gain.gain.value = 0.085;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      osc.start();
      activeNodes.push(osc, filter, gain);
    });
  }

  window.HorizonAudio = {
    toggleSound(type) {
      const audioCtx = ensureContext();
      if (!audioCtx) return null;

      if (activeSound === type) {
        stopAmbient();
        return null;
      }

      stopAmbient();
      if (type === "rain") startRain(audioCtx);
      else if (type === "wind") startWind(audioCtx);
      else if (type === "pad") startPad(audioCtx);

      activeSound = type;
      return activeSound;
    },
    stop() {
      stopAmbient();
    },
    setVolume(nextVol) {
      volume = Math.min(1, Math.max(0, Number(nextVol)));
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.05);
      }
    },
    getActiveSound() {
      return activeSound;
    },
    playChime() {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.09 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.45);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.46);
      });
    }
  };
})();
