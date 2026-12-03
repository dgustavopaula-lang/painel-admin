"use strict";

function cor(peca) {
    return peca?.split("_")[0];
}

function capturas(t, l, c) {
    const peca = t[l]?.[c];
    if (!peca) return [];

    const resultado = [];

    for (const dl of [-1, 1]) {
        for (const dc of [-1, 1]) {
            const alvo = t[l + dl]?.[c + dc];
            const destino = t[l + 2 * dl]?.[c + 2 * dc];

            if (alvo && cor(alvo) !== cor(peca)
                && destino === null) {
                resultado.push({
                    linha: l + 2 * dl,
                    coluna: c + 2 * dc,
                    captura: [l + dl, c + dc]
                });
            }
        }
    }

    return resultado;
}

function promover(peca, linha) {
    if (peca === "branca" && linha === 0)
        return "branca_dama";

    if (peca === "preta" && linha === 7)
        return "preta_dama";

    return peca;
}

if (typeof module !== "undefined") {
    module.exports = { cor, capturas, promover };
}
