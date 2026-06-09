/** Pseudo-embedding for demo / offline — deterministic from text */
export function pseudoEmbed(text: string, dims = 64): number[] {
  const vec = new Array(dims).fill(0);
  const normalized = text.toLowerCase().trim();
  for (let i = 0; i < normalized.length; i++) {
    const c = normalized.charCodeAt(i);
    vec[i % dims] += c / 255;
    vec[(i * 7 + 3) % dims] += (c % 17) / 17;
  }
  const mag = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
  return vec.map((v) => v / mag);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let ma = 0;
  let mb = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    ma += a[i] * a[i];
    mb += b[i] * b[i];
  }
  return dot / (Math.sqrt(ma) * Math.sqrt(mb) || 1);
}

export async function embedText(text: string): Promise<number[]> {
  const key = process.env.OPENAI_API_KEY;
  if (!key || key.startsWith("sk-...")) {
    return pseudoEmbed(text, 1536);
  }

  try {
    const res = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "text-embedding-3-small",
        input: text,
        dimensions: 1536,
      }),
    });
    if (!res.ok) return pseudoEmbed(text, 1536);
    const json = (await res.json()) as {
      data: { embedding: number[] }[];
    };
    return json.data[0]?.embedding ?? pseudoEmbed(text, 1536);
  } catch {
    return pseudoEmbed(text, 1536);
  }
}

/** K-means style cluster layout — returns new x/y for each element */
export function clusterLayout(
  elements: { id: string; text: string }[],
  k = 3,
): Map<string, { x_percent: number; y_percent: number }> {
  if (elements.length === 0) return new Map();

  const embeddings = elements.map((e) => ({
    id: e.id,
    vec: pseudoEmbed(e.text, 32),
  }));

  const centroids = embeddings.slice(0, Math.min(k, embeddings.length)).map((e) => [...e.vec]);
  const assignments = new Array(embeddings.length).fill(0);

  for (let iter = 0; iter < 12; iter++) {
    for (let i = 0; i < embeddings.length; i++) {
      let best = 0;
      let bestSim = -Infinity;
      for (let c = 0; c < centroids.length; c++) {
        const sim = cosineSimilarity(embeddings[i].vec, centroids[c]);
        if (sim > bestSim) {
          bestSim = sim;
          best = c;
        }
      }
      assignments[i] = best;
    }
    for (let c = 0; c < centroids.length; c++) {
      const members = embeddings.filter((_, i) => assignments[i] === c);
      if (members.length === 0) continue;
      for (let d = 0; d < centroids[c].length; d++) {
        centroids[c][d] = members.reduce((s, m) => s + m.vec[d], 0) / members.length;
      }
    }
  }

  const gridPositions = [
    { x: 15, y: 20 },
    { x: 50, y: 25 },
    { x: 25, y: 55 },
    { x: 60, y: 60 },
  ];

  const result = new Map<string, { x_percent: number; y_percent: number }>();
  elements.forEach((el, i) => {
    const cluster = assignments[i];
    const base = gridPositions[cluster % gridPositions.length];
    const jitter = (i % 5) * 4;
    result.set(el.id, {
      x_percent: Math.min(85, base.x + jitter),
      y_percent: Math.min(80, base.y + (i % 3) * 6),
    });
  });
  return result;
}
