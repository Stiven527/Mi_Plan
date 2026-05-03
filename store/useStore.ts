import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type Priority = "alta" | "media" | "baja";

export interface Tarea {
  id: string;
  titulo: string;
  descripcion?: string;
  completada: boolean;
  prioridad: Priority;
  fecha: string; // ISO date string YYYY-MM-DD
  orden: number;
}

export interface Meta {
  id: string;
  titulo: string;
  descripcion?: string;
  progreso: number; // 0-100
  rachaActual: number;
  rachaMaxima: number;
  ultimaCompletada?: string; // ISO date string
  color: string;
  icono: string;
}

export interface Habito {
  id: string;
  metaId: string;
  fecha: string;
  completado: boolean;
}

export interface Mensaje {
  id: string;
  rol: "user" | "assistant";
  contenido: string;
  timestamp: number;
}

export interface ConfigPomodoro {
  trabajoMin: number;
  descansoMin: number;
  descansoLargoMin: number;
  ciclosAntesDescansoLargo: number;
}

interface AppState {
  // Tareas
  tareas: Tarea[];
  agregarTarea: (tarea: Omit<Tarea, "id" | "orden">) => void;
  toggleTarea: (id: string) => void;
  eliminarTarea: (id: string) => void;
  reordenarTareas: (tareasOrdenadas: Tarea[]) => void;
  actualizarTarea: (id: string, cambios: Partial<Tarea>) => void;

  // Metas
  metas: Meta[];
  agregarMeta: (meta: Omit<Meta, "id" | "rachaActual" | "rachaMaxima">) => void;
  actualizarProgreso: (id: string, progreso: number) => void;
  marcarHabitoHoy: (metaId: string) => void;
  eliminarMeta: (id: string) => void;

  // Hábitos (registro histórico)
  habitos: Habito[];

  // Chat Coach
  mensajes: Mensaje[];
  agregarMensaje: (msg: Omit<Mensaje, "id" | "timestamp">) => void;
  limpiarChat: () => void;

  // Pomodoro config
  configPomodoro: ConfigPomodoro;
  actualizarConfigPomodoro: (config: Partial<ConfigPomodoro>) => void;

  // API Key (guardada localmente)
  apiKey: string;
  setApiKey: (key: string) => void;
}

const hoy = () => new Date().toISOString().split("T")[0];
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      tareas: [],
      agregarTarea: (tarea) =>
        set((s) => ({
          tareas: [
            ...s.tareas,
            { ...tarea, id: uid(), orden: s.tareas.length },
          ],
        })),
      toggleTarea: (id) =>
        set((s) => ({
          tareas: s.tareas.map((t) =>
            t.id === id ? { ...t, completada: !t.completada } : t
          ),
        })),
      eliminarTarea: (id) =>
        set((s) => ({ tareas: s.tareas.filter((t) => t.id !== id) })),
      reordenarTareas: (tareasOrdenadas) =>
        set({ tareas: tareasOrdenadas }),
      actualizarTarea: (id, cambios) =>
        set((s) => ({
          tareas: s.tareas.map((t) => (t.id === id ? { ...t, ...cambios } : t)),
        })),

      metas: [],
      agregarMeta: (meta) =>
        set((s) => ({
          metas: [
            ...s.metas,
            { ...meta, id: uid(), rachaActual: 0, rachaMaxima: 0 },
          ],
        })),
      actualizarProgreso: (id, progreso) =>
        set((s) => ({
          metas: s.metas.map((m) =>
            m.id === id ? { ...m, progreso: Math.min(100, Math.max(0, progreso)) } : m
          ),
        })),
      marcarHabitoHoy: (metaId) => {
        const fechaHoy = hoy();
        const { habitos, metas } = get();
        const yaCompletado = habitos.some(
          (h) => h.metaId === metaId && h.fecha === fechaHoy && h.completado
        );
        if (yaCompletado) return;

        const nuevoHabito: Habito = {
          id: uid(),
          metaId,
          fecha: fechaHoy,
          completado: true,
        };

        const meta = metas.find((m) => m.id === metaId);
        if (!meta) return;

        const ayer = new Date();
        ayer.setDate(ayer.getDate() - 1);
        const ayerStr = ayer.toISOString().split("T")[0];
        const rachaConsecutiva =
          meta.ultimaCompletada === ayerStr || meta.ultimaCompletada === fechaHoy
            ? meta.rachaActual + 1
            : 1;

        set((s) => ({
          habitos: [...s.habitos, nuevoHabito],
          metas: s.metas.map((m) =>
            m.id === metaId
              ? {
                  ...m,
                  ultimaCompletada: fechaHoy,
                  rachaActual: rachaConsecutiva,
                  rachaMaxima: Math.max(m.rachaMaxima, rachaConsecutiva),
                }
              : m
          ),
        }));
      },
      eliminarMeta: (id) =>
        set((s) => ({
          metas: s.metas.filter((m) => m.id !== id),
          habitos: s.habitos.filter((h) => h.metaId !== id),
        })),

      habitos: [],

      mensajes: [],
      agregarMensaje: (msg) =>
        set((s) => ({
          mensajes: [
            ...s.mensajes,
            { ...msg, id: uid(), timestamp: Date.now() },
          ],
        })),
      limpiarChat: () => set({ mensajes: [] }),

      configPomodoro: {
        trabajoMin: 25,
        descansoMin: 5,
        descansoLargoMin: 15,
        ciclosAntesDescansoLargo: 4,
      },
      actualizarConfigPomodoro: (config) =>
        set((s) => ({
          configPomodoro: { ...s.configPomodoro, ...config },
        })),

      apiKey: "",
      setApiKey: (key) => set({ apiKey: key }),
    }),
    {
      name: "miplan-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
