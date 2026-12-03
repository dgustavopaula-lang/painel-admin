import { melhorLance } from "./ia.js";
onmessage = ({ data }) => postMessage({ ...data, san: melhorLance(data.pgn, data.nivel) });
