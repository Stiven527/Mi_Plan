import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStore } from "../store/useStore";
import { sugerirSiguienteTarea } from "../lib/claude";

type FasePomodoro = "trabajo" | "descanso" | "descansoLargo";

const FASES: Record<FasePomodoro, { label: string; color: string; bg: string }> = {
  trabajo: { label: "Enfoque", color: "#6366f1", bg: "#eef2ff" },
  descanso: { label: "Descanso corto", color: "#10b981", bg: "#f0fdf4" },
  descansoLargo: { label: "Descanso largo", color: "#06b6d4", bg: "#ecfeff" },
};

export default function EnfoqueScreen() {
  const { tareas, configPomodoro, actualizarConfigPomodoro, apiKey } = useStore();

  const [fase, setFase] = useState<FasePomodoro>("trabajo");
  const [segundos, setSegundos] = useState(configPomodoro.trabajoMin * 60);
  const [activo, setActivo] = useState(false);
  const [ciclos, setCiclos] = useState(0);
  const [sugerencia, setSugerencia] = useState<string | null>(null);
  const [cargandoSugerencia, setCargandoSugerencia] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulsoAnim = useRef(new Animated.Value(1)).current;

  const duracionActual = useCallback((): number => {
    if (fase === "trabajo") return configPomodoro.trabajoMin * 60;
    if (fase === "descanso") return configPomodoro.descansoMin * 60;
    return configPomodoro.descansoLargoMin * 60;
  }, [fase, configPomodoro]);

  // Animación pulso cuando activo
  useEffect(() => {
    if (activo) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulsoAnim, { toValue: 1.04, duration: 1000, useNativeDriver: true }),
          Animated.timing(pulsoAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulsoAnim.stopAnimation();
      pulsoAnim.setValue(1);
    }
  }, [activo]);

  // Countdown
  useEffect(() => {
    if (activo) {
      intervalRef.current = setInterval(() => {
        setSegundos((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            handleFaseTerminada();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [activo]);

  const handleFaseTerminada = async () => {
    setActivo(false);

    if (fase === "trabajo") {
      const nuevosCiclos = ciclos + 1;
      setCiclos(nuevosCiclos);

      // Obtener sugerencia de Claude
      if (apiKey) {
        setCargandoSugerencia(true);
        try {
          const sug = await sugerirSiguienteTarea(tareas, nuevosCiclos, apiKey);
          setSugerencia(sug);
        } catch {
          setSugerencia(null);
        } finally {
          setCargandoSugerencia(false);
        }
      }

      const esDescansoLargo =
        nuevosCiclos % configPomodoro.ciclosAntesDescansoLargo === 0;
      const siguienteFase: FasePomodoro = esDescansoLargo
        ? "descansoLargo"
        : "descanso";

      Alert.alert(
        "¡Pomodoro completado! 🎉",
        esDescansoLargo
          ? `¡${nuevosCiclos} ciclos! Tómate un descanso largo de ${configPomodoro.descansoLargoMin} min.`
          : `Descansa ${configPomodoro.descansoMin} min. Ya van ${nuevosCiclos} pomodoros.`,
        [
          {
            text: "Iniciar descanso",
            onPress: () => {
              setFase(siguienteFase);
              setSegundos(
                esDescansoLargo
                  ? configPomodoro.descansoLargoMin * 60
                  : configPomodoro.descansoMin * 60
              );
            },
          },
        ]
      );
    } else {
      Alert.alert(
        "Descanso terminado",
        "¿Listo para otro pomodoro?",
        [
          {
            text: "¡Vamos!",
            onPress: () => {
              setFase("trabajo");
              setSegundos(configPomodoro.trabajoMin * 60);
            },
          },
        ]
      );
    }
  };

  const toggleTimer = () => setActivo((prev) => !prev);

  const resetTimer = () => {
    setActivo(false);
    setSegundos(duracionActual());
    setSugerencia(null);
  };

  const cambiarFase = (nuevaFase: FasePomodoro) => {
    setActivo(false);
    setFase(nuevaFase);
    const durations: Record<FasePomodoro, number> = {
      trabajo: configPomodoro.trabajoMin * 60,
      descanso: configPomodoro.descansoMin * 60,
      descansoLargo: configPomodoro.descansoLargoMin * 60,
    };
    setSegundos(durations[nuevaFase]);
    setSugerencia(null);
  };

  const min = Math.floor(segundos / 60).toString().padStart(2, "0");
  const sec = (segundos % 60).toString().padStart(2, "0");
  const config = FASES[fase];

  const tareasHoy = tareas.filter(
    (t) =>
      t.fecha === new Date().toISOString().split("T")[0] && !t.completada
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: config.bg }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Text style={styles.titulo}>Enfoque</Text>

        {/* Selector de fase */}
        <View style={styles.faseSelector}>
          {(Object.keys(FASES) as FasePomodoro[]).map((f) => (
            <TouchableOpacity
              key={f}
              style={[
                styles.faseBtn,
                fase === f && { backgroundColor: config.color },
              ]}
              onPress={() => cambiarFase(f)}
            >
              <Text
                style={[
                  styles.faseBtnText,
                  fase === f && styles.faseBtnTextActivo,
                ]}
              >
                {FASES[f].label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Temporizador */}
        <Animated.View
          style={[
            styles.timerCirculo,
            { borderColor: config.color, transform: [{ scale: pulsoAnim }] },
          ]}
        >
          <Text style={[styles.timerTime, { color: config.color }]}>
            {min}:{sec}
          </Text>
          <Text style={[styles.timerFase, { color: config.color + "99" }]}>
            {config.label}
          </Text>
        </Animated.View>

        {/* Controles */}
        <View style={styles.controles}>
          <TouchableOpacity style={styles.btnReset} onPress={resetTimer}>
            <Text style={styles.btnResetText}>↺</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btnPlay, { backgroundColor: config.color }]}
            onPress={toggleTimer}
          >
            <Text style={styles.btnPlayText}>{activo ? "⏸" : "▶"}</Text>
          </TouchableOpacity>

          <View style={styles.ciclosWrap}>
            <Text style={[styles.ciclosNum, { color: config.color }]}>{ciclos}</Text>
            <Text style={styles.ciclosLabel}>🍅</Text>
          </View>
        </View>

        {/* Sugerencia IA post-pomodoro */}
        {(sugerencia || cargandoSugerencia) && (
          <View style={[styles.sugerenciaCard, { borderLeftColor: config.color }]}>
            <Text style={styles.sugerenciaTitulo}>💡 Sugerencia de Claude</Text>
            {cargandoSugerencia ? (
              <Text style={styles.sugerenciaTexto}>Cargando sugerencia...</Text>
            ) : (
              <Text style={styles.sugerenciaTexto}>{sugerencia}</Text>
            )}
          </View>
        )}

        {/* Config rápida */}
        <View style={styles.configCard}>
          <Text style={styles.configTitulo}>Configuración</Text>
          <View style={styles.configRow}>
            <View style={styles.configItem}>
              <Text style={styles.configLabel}>Trabajo</Text>
              <View style={styles.configControles}>
                <TouchableOpacity
                  onPress={() =>
                    actualizarConfigPomodoro({
                      trabajoMin: Math.max(1, configPomodoro.trabajoMin - 5),
                    })
                  }
                  style={styles.configBtn}
                >
                  <Text style={styles.configBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.configVal}>{configPomodoro.trabajoMin}m</Text>
                <TouchableOpacity
                  onPress={() =>
                    actualizarConfigPomodoro({
                      trabajoMin: Math.min(60, configPomodoro.trabajoMin + 5),
                    })
                  }
                  style={styles.configBtn}
                >
                  <Text style={styles.configBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.configItem}>
              <Text style={styles.configLabel}>Descanso</Text>
              <View style={styles.configControles}>
                <TouchableOpacity
                  onPress={() =>
                    actualizarConfigPomodoro({
                      descansoMin: Math.max(1, configPomodoro.descansoMin - 1),
                    })
                  }
                  style={styles.configBtn}
                >
                  <Text style={styles.configBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.configVal}>{configPomodoro.descansoMin}m</Text>
                <TouchableOpacity
                  onPress={() =>
                    actualizarConfigPomodoro({
                      descansoMin: Math.min(30, configPomodoro.descansoMin + 1),
                    })
                  }
                  style={styles.configBtn}
                >
                  <Text style={styles.configBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Tareas pendientes hoy */}
        {tareasHoy.length > 0 && (
          <View style={styles.tareasCard}>
            <Text style={styles.tareasCardTitulo}>
              Pendientes hoy ({tareasHoy.length})
            </Text>
            {tareasHoy.slice(0, 4).map((t) => (
              <View key={t.id} style={styles.tareaRow}>
                <View
                  style={[
                    styles.tareaPoint,
                    {
                      backgroundColor:
                        t.prioridad === "alta"
                          ? "#ef4444"
                          : t.prioridad === "media"
                          ? "#f59e0b"
                          : "#10b981",
                    },
                  ]}
                />
                <Text style={styles.tareaText} numberOfLines={1}>
                  {t.titulo}
                </Text>
              </View>
            ))}
            {tareasHoy.length > 4 && (
              <Text style={styles.masItems}>+{tareasHoy.length - 4} más...</Text>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, alignItems: "center", paddingBottom: 40 },
  titulo: { fontSize: 26, fontWeight: "800", color: "#111827", alignSelf: "flex-start" },
  faseSelector: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 4,
    marginTop: 16,
    marginBottom: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    width: "100%",
  },
  faseBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: "center",
  },
  faseBtnText: { fontSize: 12, fontWeight: "600", color: "#9ca3af" },
  faseBtnTextActivo: { color: "#fff" },
  timerCirculo: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 6,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 32,
  },
  timerTime: { fontSize: 52, fontWeight: "800", letterSpacing: 2 },
  timerFase: { fontSize: 14, fontWeight: "600", marginTop: 4 },
  controles: {
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
    marginBottom: 28,
  },
  btnReset: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  btnResetText: { fontSize: 22, color: "#6b7280" },
  btnPlay: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  btnPlayText: { fontSize: 28, color: "#fff" },
  ciclosWrap: { alignItems: "center" },
  ciclosNum: { fontSize: 26, fontWeight: "800" },
  ciclosLabel: { fontSize: 18 },
  sugerenciaCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 4,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  sugerenciaTitulo: { fontSize: 13, fontWeight: "700", color: "#374151", marginBottom: 6 },
  sugerenciaTexto: { fontSize: 14, color: "#4b5563", lineHeight: 20 },
  configCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  configTitulo: { fontSize: 14, fontWeight: "700", color: "#374151", marginBottom: 12 },
  configRow: { flexDirection: "row", gap: 16 },
  configItem: { flex: 1, alignItems: "center" },
  configLabel: { fontSize: 12, color: "#6b7280", marginBottom: 6 },
  configControles: { flexDirection: "row", alignItems: "center", gap: 8 },
  configBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
  },
  configBtnText: { fontSize: 18, fontWeight: "600", color: "#374151" },
  configVal: { fontSize: 16, fontWeight: "700", color: "#111827", minWidth: 36, textAlign: "center" },
  tareasCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  tareasCardTitulo: { fontSize: 14, fontWeight: "700", color: "#374151", marginBottom: 10 },
  tareaRow: { flexDirection: "row", alignItems: "center", marginVertical: 4 },
  tareaPoint: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  tareaText: { fontSize: 13, color: "#4b5563", flex: 1 },
  masItems: { fontSize: 12, color: "#9ca3af", marginTop: 4 },
});
