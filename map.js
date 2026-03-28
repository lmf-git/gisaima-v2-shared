export const CHUNK_SIZE = 20;

export function getChunkKey(x, y) {
  const chunkX = Math.floor(x / CHUNK_SIZE);
  const chunkY = Math.floor(y / CHUNK_SIZE);
  return `${chunkX},${chunkY}`;
}

export class SimplexNoise {
  constructor(seed) {
    this.seed = seed || Math.random();
    const p = new Uint8Array(512);
    for (let i = 0; i < 256; i++) {
      p[i] = i;
    }

    const rand = this.createRNG(this.seed);
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [p[i], p[j]] = [p[j], p[i]];
    }
    for (let i = 0; i < 256; i++) {
      p[i + 256] = p[i];
    }

    this.perm = p;
    this.perm12 = new Uint8Array(512);
    for (let i = 0; i < 512; i++) {
      this.perm12[i] = p[i] % 12;
    }

    this.grad3 = [
      [1, 1], [-1, 1], [1, -1], [-1, -1],
      [1, 0], [-1, 0], [0, 1], [0, -1]
    ];

    this.fbmCache = new Map();
    this.fbmCacheHits = 0;
    this.fbmCacheMisses = 0;
    this.fbmMaxCacheSize = 2048;
    this.F2 = 0.5 * (Math.sqrt(3) - 1);
    this.G2 = (3 - Math.sqrt(3)) / 6;
  }

  createRNG(seed) {
    const s = Math.sin(seed) * 10000;
    return function () {
      const x = Math.sin(seed++) * s;
      return x - Math.floor(x);
    };
  }

  dot(g, x, y) {
    if (!g) return 0;
    const gx = Array.isArray(g) && g.length > 0 ? g[0] : 0;
    const gy = Array.isArray(g) && g.length > 1 ? g[1] : 0;
    return gx * x + gy * y;
  }

  noise2D(x, y) {
    const s = (x + y) * this.F2;
    const i = Math.floor(x + s);
    const j = Math.floor(y + s);
    const t = (i + j) * this.G2;
    const X0 = i - t;
    const Y0 = j - t;
    const x0 = x - X0;
    const y0 = y - Y0;
    const i1 = x0 > y0 ? 1 : 0;
    const j1 = x0 > y0 ? 0 : 1;
    const x1 = x0 - i1 + this.G2;
    const y1 = y0 - j1 + this.G2;
    const x2 = x0 - 1 + 2 * this.G2;
    const y2 = y0 - 1 + 2 * this.G2;

    let n0 = 0; let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 > 0) {
      const ii = i & 255;
      const jj = j & 255;
      const gi0 = this.perm12[(ii + this.perm[jj]) & 255] % this.grad3.length;
      t0 *= t0;
      n0 = t0 * t0 * this.dot(this.grad3[gi0], x0, y0);
    }

    let n1 = 0; let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 > 0) {
      const ii = (i + i1) & 255;
      const jj = (j + j1) & 255;
      const gi1 = this.perm12[(ii + this.perm[jj]) & 255] % this.grad3.length;
      t1 *= t1;
      n1 = t1 * t1 * this.dot(this.grad3[gi1], x1, y1);
    }

    let n2 = 0; let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 > 0) {
      const ii = (i + 1) & 255;
      const jj = (j + 1) & 255;
      const gi2 = this.perm12[(ii + this.perm[jj]) & 255] % this.grad3.length;
      t2 *= t2;
      n2 = t2 * t2 * this.dot(this.grad3[gi2], x2, y2);
    }

    return 70.0 * (n0 + n1 + n2);
  }

  getFBM(x, y, options = {}) {
    const rx = Math.round(x * 100) / 100;
    const ry = Math.round(y * 100) / 100;
    const {
      scale = 0.005,
      octaves = 6,
      persistence = 0.5,
      lacunarity = 2,
      amplitude = 1,
      frequency = 1,
      ridged = false
    } = options;

    const cacheKey = `${rx},${ry},${scale},${octaves},${persistence},${lacunarity},${ridged ? 1 : 0}`;
    const cached = this.fbmCache.get(cacheKey);
    if (cached !== undefined) {
      this.fbmCacheHits++;
      return cached;
    }

    this.fbmCacheMisses++;

    let value = 0;
    let amp = amplitude;
    let freq = frequency;
    let maxValue = 0;

    for (let i = 0; i < octaves; i++) {
      const noiseVal = this.noise2D(rx * freq * scale, ry * freq * scale);
      let octaveValue;
      if (ridged) {
        octaveValue = 1.0 - Math.abs(noiseVal);
        octaveValue *= octaveValue;
      } else {
        octaveValue = (noiseVal * 0.5) + 0.5;
      }
      value += amp * octaveValue;
      maxValue += amp;
      amp *= persistence;
      freq *= lacunarity;
    }

    const result = value / maxValue;
    if (this.fbmCache.size >= this.fbmMaxCacheSize) {
      const deleteCount = Math.floor(this.fbmMaxCacheSize / 4);
      let i = 0;
      for (const key of this.fbmCache.keys()) {
        this.fbmCache.delete(key);
        i++;
        if (i >= deleteCount) break;
      }
    }

    this.fbmCache.set(cacheKey, result);
    return result;
  }

  getNoise(x, y, options = {}) {
    return this.getFBM(x, y, options);
  }
}
