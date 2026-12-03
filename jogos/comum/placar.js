// Placar local (só neste navegador). A persistência na API central ainda não está ligada.
const NIVEL_RATING = { 1: 800, 2: 1100, 3: 1400 };

export function lerPlacar(jogo) {
  const base = { rating: 1000, v: 0, e: 0, d: 0 };
  try { return { ...base, ...JSON.parse(localStorage.getItem("nxtc_gold_" + jogo)) }; }
  catch { return base; }
}

// resultado: 1 vitória, 0.5 empate, 0 derrota (fórmula Elo, K=32)
export function registrar(jogo, nivel, resultado) {
  const p = lerPlacar(jogo);
  const esperado = 1 / (1 + 10 ** ((NIVEL_RATING[nivel] - p.rating) / 400));
  p.rating = Math.round(p.rating + 32 * (resultado - esperado));
  if (resultado === 1) p.v++; else if (resultado === 0) p.d++; else p.e++;
  try { localStorage.setItem("nxtc_gold_" + jogo, JSON.stringify(p)); } catch { /* sem armazenamento */ }
  return p;
}

export function textoPlacar(jogo) {
  const p = lerPlacar(jogo);
  return `Rating local ${p.rating} · ${p.v}V ${p.e}E ${p.d}D`;
}
