import { midiLabel } from "./pitch.mjs?v=3.3.0";
export function vocalGuideState(step, low, high) {
  const stage = Math.max(0, Math.min(2, Number(step) || 0));
  const validLow = Number.isInteger(low) && low >= 0 && low <= 127;
  const validHigh = Number.isInteger(high) && high >= 0 && high <= 127;
  const complete = validLow && validHigh && high > low;
  return {
    title: [
      "Encuentra tu grave cómodo",
      "Ahora encuentra tu agudo cómodo",
      "Este es tu rango observado",
    ][stage],
    copy: [
      "Activa el micrófono. Baja poco a poco y sostén tu nota grave cómoda durante un segundo.",
      "Sube poco a poco. Sostén tu nota aguda cómoda durante un segundo, sin empujar la voz.",
      "Repite la prueba otro día para comparar. Guarda este resultado si cantaste sin esfuerzo.",
    ][stage],
    action: ["Continuar con los agudos", "Ver mi rango", "Medir de nuevo"][
      stage
    ],
    disabled: stage === 0 ? !validLow : stage === 1 ? !complete : false,
    answer:
      stage === 2 && complete ? `${midiLabel(low)} — ${midiLabel(high)}` : "",
  };
}
