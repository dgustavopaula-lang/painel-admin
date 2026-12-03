import { melhor } from "./motor.js";
onmessage = ({ data }) => postMessage({ ...data, lance: melhor(data.t, data.vez, data.nivel) });
