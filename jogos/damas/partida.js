"use strict";

const motor = typeof module !== "undefined"
    ? require("./engine.js")
    : { criarTabuleiro, movimentos };

const regras = typeof module !== "undefined"
    ? require("./regras.js")
    : { cor, capturas, promover };

function novaPartida() {
    return {
        tabuleiro: motor.criarTabuleiro(),
        turno: "branca",
        jogadas: 0,
        vencedor: null,
        sequencia: null
    };
}

function opcoes(p) {
    if (p.vencedor) return [];

    const simples = [];
    const ataques = [];

    for (let l = 0; l < 8; l++) {
        for (let c = 0; c < 8; c++) {
            const v = p.tabuleiro[l][c];

            if (regras.cor(v) !== p.turno) continue;

            if (p.sequencia &&
                (l !== p.sequencia[0] ||
                 c !== p.sequencia[1])) continue;

            for (const m of regras.capturas(p.tabuleiro,l,c))
                ataques.push({ origem: [l,c], ...m });

            if (v.endsWith("_dama")) {
                for (const dl of [-1,1])
                    for (const dc of [-1,1])
                        if (p.tabuleiro[l+dl]?.[c+dc] === null)
                            simples.push({
                                origem: [l,c],
                                linha: l+dl,
                                coluna: c+dc
                            });
            } else {
                for (const m of motor.movimentos(p.tabuleiro,l,c))
                    simples.push({ origem: [l,c], ...m });
            }
        }
    }

    return ataques.length ? ataques :
        p.sequencia ? [] : simples;
}

function jogar(p, origem, destino) {
    const m = opcoes(p).find(x =>
        x.origem[0] === origem[0] &&
        x.origem[1] === origem[1] &&
        x.linha === destino[0] &&
        x.coluna === destino[1]
    );

    if (!m) return false;

    const [l,c] = origem;
    const t = p.tabuleiro;

    t[m.linha][m.coluna] = t[l][c];
    t[l][c] = null;

    if (m.captura) {
        t[m.captura[0]][m.captura[1]] = null;

        if (regras.capturas(t,m.linha,m.coluna).length) {
            p.sequencia = [m.linha,m.coluna];
            return true;
        }
    }

    t[m.linha][m.coluna] =
        regras.promover(t[m.linha][m.coluna],m.linha);

    p.sequencia = null;
    p.jogadas++;

    const anterior = p.turno;

    p.turno = anterior === "branca"
        ? "preta" : "branca";

    if (!opcoes(p).length)
        p.vencedor = anterior;

    return true;
}

if (typeof module !== "undefined")
    module.exports = { novaPartida, opcoes, jogar };
