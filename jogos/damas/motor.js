// Damas brasileiras: dama voadora, captura obrigatória, lei da maioria,
// promoção só quando o lance termina na última linha.
export const DIRS = [[-1,-1],[-1,1],[1,-1],[1,1]];
export const cor = p => p ? p[0] : null;          // "b" ou "p"
const dama = p => p.length === 2;                 // "bD" / "pD"
const dentro = (l,c) => l >= 0 && l < 8 && c >= 0 && c < 8;

export function inicial() {
  return Array.from({length:8}, (_,l) => Array.from({length:8}, (_,c) =>
    (l+c) % 2 === 0 ? null : l < 3 ? "p" : l > 4 ? "b" : null));
}

function capturasDe(t, l, c, peca, tomadas, caminho, saida) {
  let continuou = false;
  for (const [dl,dc] of DIRS) {
    let y = l+dl, x = c+dc;
    if (dama(peca)) while (dentro(y,x) && !t[y][x]) { y+=dl; x+=dc; }
    if (!dentro(y,x) || !t[y][x] || cor(t[y][x]) === cor(peca)) continue;
    if (tomadas.some(([a,b]) => a===y && b===x)) continue;
    let ny = y+dl, nx = x+dc;
    while (dentro(ny,nx) && !t[ny][nx]) {
      continuou = true;
      capturasDe(t, ny, nx, peca, [...tomadas,[y,x]], [...caminho,[ny,nx]], saida);
      if (!dama(peca)) break;
      ny+=dl; nx+=dc;
    }
  }
  if (!continuou && tomadas.length) saida.push({ caminho, tomadas });
}

export function lances(t, vez) {
  const capt = [], simples = [];
  for (let l=0;l<8;l++) for (let c=0;c<8;c++) {
    const p = t[l][c];
    if (cor(p) !== vez) continue;
    t[l][c] = null;                               // origem fica livre durante a sequência
    capturasDe(t, l, c, p, [], [[l,c]], capt);
    t[l][c] = p;
    for (const [dl,dc] of DIRS) {
      if (!dama(p) && dl !== (vez === "b" ? -1 : 1)) continue;
      let y=l+dl, x=c+dc;
      while (dentro(y,x) && !t[y][x]) {
        simples.push({ caminho:[[l,c],[y,x]], tomadas:[] });
        if (!dama(p)) break;
        y+=dl; x+=dc;
      }
    }
  }
  if (!capt.length) return simples;
  const max = Math.max(...capt.map(m => m.tomadas.length));
  return capt.filter(m => m.tomadas.length === max);
}

export function aplicar(t, m) {
  const n = t.map(r => r.slice());
  const [l,c] = m.caminho[0], [y,x] = m.caminho.at(-1);
  let p = n[l][c];
  n[l][c] = null;
  for (const [a,b] of m.tomadas) n[a][b] = null;
  if (!dama(p) && y === (p === "b" ? 0 : 7)) p += "D";
  n[y][x] = p;
  return n;
}

function avaliar(t, vez) {
  let s = 0;
  for (let l=0;l<8;l++) for (let c=0;c<8;c++) {
    const p = t[l][c];
    if (!p) continue;
    const avanco = p === "b" ? 7-l : l;
    const v = dama(p) ? 300 : 100 + avanco*4 + (c > 1 && c < 6 ? 6 : 0);
    s += cor(p) === vez ? v : -v;
  }
  return s;
}

// minimax (negamax) com poda alfa-beta
function busca(t, vez, prof, a, b) {
  const ls = lances(t, vez);
  if (!ls.length) return -100000 - prof;
  if (prof <= 0 && !ls[0].tomadas.length) return avaliar(t, vez);
  for (const m of ls) {
    const s = -busca(aplicar(t,m), vez === "b" ? "p" : "b", prof-1, -b, -a);
    if (s >= b) return b;
    if (s > a) a = s;
  }
  return a;
}

export function melhor(t, vez, nivel) {
  const ls = lances(t, vez);
  if (nivel === 1 && Math.random() < 0.5) return ls[Math.floor(Math.random()*ls.length)];
  const prof = { 1: 1, 2: 4, 3: 7 }[nivel];
  let top = -Infinity, escolhas = [];
  for (const m of ls) {
    // janela aberta no empate para o sorteio não escolher lance pior
    const s = -busca(aplicar(t,m), vez === "b" ? "p" : "b", prof-1, -Infinity, -(top-1));
    if (s > top) { top = s; escolhas = [m]; } else if (s === top) escolhas.push(m);
  }
  return escolhas[Math.floor(Math.random()*escolhas.length)];
}
