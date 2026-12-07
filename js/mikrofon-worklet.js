// T³ – Audio-Worklet: reicht die Mikrofon-Samples ohne Verzögerung an die Seite weiter.
// Läuft im Audio-Thread des Browsers. Sammelt 256 Samples und schickt sie dann.

class T3MikrofonWeitergabe extends AudioWorkletProcessor {
  constructor() {
    super();
    this.puffer = new Float32Array(256);
    this.pos = 0;
  }

  process(inputs) {
    const eingang = inputs[0] && inputs[0][0];
    if (eingang) {
      for (let i = 0; i < eingang.length; i++) {
        this.puffer[this.pos++] = eingang[i];
        if (this.pos === this.puffer.length) {
          this.port.postMessage(this.puffer, [this.puffer.buffer]);
          this.puffer = new Float32Array(256);
          this.pos = 0;
        }
      }
    }
    return true;
  }
}

registerProcessor('t3-mikrofon', T3MikrofonWeitergabe);
