// IA: negamax + poda alfa-beta; material e tabelas de casa (centipeões).
import { Chess } from "./vendor/chess.js";

const VALOR = { p:100, n:320, b:330, r:500, q:900, k:0 };
const CAVALO = [
 [-50,-40,-30,-30,-30,-30,-40,-50],[-40,-20,0,0,0,0,-20,-40],
 [-30,0,10,15,15,10,0,-30],[-30,5,15,20,20,15,5,-30],
 [-30,0,15,20,20,15,0,-30],[-30,5,10,15,15,10,5,-30],
 [-40,-20,0,5,5,0,-20,-40],[-50,-40,-30,-30,-30,-30,-40,-50]];

function avaliar(j) {
  let s = 0;
  j.board().forEach((linha,l) => linha.forEach((p,c) => {
    if (!p) return;
    const lr = p.color === "w" ? l : 7-l;
    const centro = 3.5 - Math.max(Math.abs(l-3.5), Math.abs(c-3.5));
    let pos = 0;
    if (p.type === "n") pos = CAVALO[lr][c];
    else if (p.type === "p") pos = (6-lr)*6 + centro*4;
    else if (p.type === "b") pos = centro*8;
    else if (p.type === "k") pos = lr === 7 ? 15 : -15;
    const v = VALOR[p.type] + pos;
    s += p.color === j.turn() ? v : -v;
  }));
  return s;
}

const ordenar = ls => ls.sort((a,b) =>
  (b.captured ? VALOR[b.captured]*10 - VALOR[b.piece] : 0) -
  (a.captured ? VALOR[a.captured]*10 - VALOR[a.piece] : 0));

// no fim da profundidade, segue só as capturas para não "esquecer" a retomada
function calma(j, a, b, resto) {
  const parado = avaliar(j);
  if (parado >= b) return b;
  if (parado > a) a = parado;
  if (!resto) return a;
  for (const m of ordenar(j.moves({verbose:true}).filter(x => x.captured))) {
    j.move(m); const s = -calma(j,-b,-a,resto-1); j.undo();
    if (s >= b) return b;
    if (s > a) a = s;
  }
  return a;
}

function busca(j, prof, a, b) {
  const ls = j.moves({verbose:true});
  if (!ls.length) return j.isCheck() ? -100000 - prof : 0;
  if (j.isDraw()) return 0;
  if (!prof) return calma(j,a,b,4);
  for (const m of ordenar(ls)) {
    j.move(m); const s = -busca(j,prof-1,-b,-a); j.undo();
    if (s >= b) return b;
    if (s > a) a = s;
  }
  return a;
}

export function melhorLance(pgn, nivel) {
  const j = new Chess();
  j.loadPgn(pgn);
  const ls = ordenar(j.moves({verbose:true}));
  if (!ls.length) return null;
  if (nivel === 1 && Math.random() < 0.5) return ls[Math.floor(Math.random()*ls.length)].san;
  if (nivel < 3) return raiz(j, ls, nivel === 1 ? 1 : 2, Infinity);
  // forte: calcula 2 lances e aprofunda para 3 enquanto houver tempo (6 s)
  const base = raiz(j, ls, 2, Infinity);
  ls.sort((a,b) => (b.san === base) - (a.san === base));
  return raiz(j, ls, 3, Date.now() + 6000) || base;
}

function raiz(j, ls, prof, limite) {
  let top = -Infinity, san = null;
  for (const m of ls) {
    if (Date.now() > limite) break;
    j.move(m); const s = -busca(j,prof-1,-Infinity,-top); j.undo();
    if (s > top) { top = s; san = m.san; }
  }
  return san;
}
