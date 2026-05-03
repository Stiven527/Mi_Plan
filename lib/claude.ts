import Anthropic from "@anthropic-ai/sdk";
import { Tarea, Meta } from "../store/useStore";

let _client: Anthropic | null = null;

function getClient(apiKey: string): Anthropic {
  if (!_client || (_client as any).apiKey !== apiKey) {
    _client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  }
  return _client;
}

// ─── Organizar tareas por prioridad ────────────────────────────────────────
export async function organizarTareasConIA(
  tareas: Tarea[],
  apiKey: string
): Promise<Tarea[]> {
  const client = getClient(apiKey);
  const pendientes = tareas.filter((t) => !t.completada);

  const prompt = `Eres un experto en productividad personal. Tienes estas tareas pendientes para hoy:
${pendientes.map((t, i) => `${i + 1}. [${t.prioridad}] ${t.titulo}${t.descripcion ? ": " + t.descripcion : ""}`).join("\n")}

Reordénalas de mayor a menor prioridad según urgencia e importancia.
Responde SOLO con un JSON array de números, siendo los índices (base 1) en el nuevo orden.
Ejemplo: [3,1,2]`;

  const msg = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 100,
    messages: [{ role: "user", content: prompt }],
  });

  const texto = (msg.content[0] as { type: string; text: string }).text.trim();
  const match = texto.match(/\[[\d,\s]+\]/);
  if (!match) return tareas;

  const orden: number[] = JSON.parse(match[0]);
  const reordenadas = orden
    .map((i) => pendientes[i - 1])
    .filter(Boolean)
    .map((t, idx) => ({ ...t, orden: idx }));

  const completadas = tareas.filter((t) => t.completada);
  return [...reordenadas, ...completadas];
}

// ─── Generar plan semanal ────────────────────────────────────────────────────
export async function generarPlanSemanal(
  metas: Meta[],
  tareasExistentes: Tarea[],
  apiKey: string
): Promise<{ fecha: string; tareas: string[] }[]> {
  const client = getClient(apiKey);

  const diasSemana = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().split("T")[0];
  });

  const prompt = `Eres un coach de productividad. Crea un plan semanal equilibrado.

Metas activas del usuario:
${metas.map((m) => `- ${m.titulo} (progreso: ${m.progreso}%)`).join("\n") || "Sin metas definidas"}

Tareas ya planificadas:
${tareasExistentes.map((t) => `- [${t.fecha}] ${t.titulo}`).join("\n") || "Ninguna"}

Genera exactamente 3-4 tareas concretas por día para los próximos 7 días (${diasSemana.join(", ")}).
Responde SOLO con JSON en este formato:
[
  {"fecha": "YYYY-MM-DD", "tareas": ["tarea 1", "tarea 2", "tarea 3"]},
  ...
]`;

  const msg = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1000,
    messages: [{ role: "user", content: prompt }],
  });

  const texto = (msg.content[0] as { type: string; text: string }).text;
  const match = texto.match(/\[[\s\S]*\]/);
  if (!match) return [];

  return JSON.parse(match[0]);
}

// ─── Sugerencia post-pomodoro ────────────────────────────────────────────────
export async function sugerirSiguienteTarea(
  tareas: Tarea[],
  ciclosCompletados: number,
  apiKey: string
): Promise<string> {
  const client = getClient(apiKey);
  const pendientes = tareas.filter((t) => !t.completada);

  if (pendientes.length === 0) {
    return "¡Todas las tareas completadas! Tómate un descanso bien merecido. 🎉";
  }

  const prompt = `El usuario acaba de completar ${ciclosCompletados} ciclos pomodoro.
Tareas pendientes:
${pendientes.map((t) => `- [${t.prioridad}] ${t.titulo}`).join("\n")}

Dame una sugerencia breve y motivadora (máx 2 oraciones) sobre qué tarea abordar a continuación y por qué.`;

  const msg = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 150,
    messages: [{ role: "user", content: prompt }],
  });

  return (msg.content[0] as { type: string; text: string }).text;
}

// ─── Chat coach de productividad ─────────────────────────────────────────────
export async function chatCoach(
  historial: { role: "user" | "assistant"; content: string }[],
  apiKey: string,
  onChunk: (chunk: string) => void
): Promise<void> {
  const client = getClient(apiKey);

  const stream = await client.messages.stream({
    model: "claude-sonnet-4-6",
    max_tokens: 600,
    system: `Eres MiPlan Coach, un asistente experto en productividad personal, gestión del tiempo y bienestar.
Tu estilo es: motivador pero práctico, directo, con ejemplos concretos.
Usas ocasionalmente emojis relevantes para dar calidez.
Cuando el usuario comparta tareas o metas, ofrece estrategias accionables.
Idioma: español latino.`,
    messages: historial,
  });

  for await (const event of stream) {
    if (
      event.type === "content_block_delta" &&
      event.delta.type === "text_delta"
    ) {
      onChunk(event.delta.text);
    }
  }
}
