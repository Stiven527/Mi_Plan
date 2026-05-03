import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStore } from "../store/useStore";
import { generarPlanSemanal } from "../lib/claude";

const DIAS_CORTO = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MESES_CORTO = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic",
];

function semanaActual() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      fecha: d.toISOString().split("T")[0],
      dia: DIAS_CORTO[d.getDay()],
      num: d.getDate(),
      mes: MESES_CORTO[d.getMonth()],
      esHoy: i === 0,
    };
  });
}

export default function SemanalScreen() {
  const { tareas, metas, agregarTarea, eliminarTarea, toggleTarea, apiKey } =
    useStore();
  const [cargando, setCargando] = useState(false);
  const [diaSeleccionado, setDiaSeleccionado] = useState(
    new Date().toISOString().split("T")[0]
  );

  const dias = semanaActual();

  const tareasDelDia = tareas
    .filter((t) => t.fecha === diaSeleccionado)
    .sort((a, b) => a.orden - b.orden);

  const handleGenerarSemana = async () => {
    if (!apiKey) {
      Alert.alert(
        "API Key requerida",
        "Ve a la pestaña Coach y configura tu API Key de Anthropic."
      );
      return;
    }
    Alert.alert(
      "Generar semana con IA",
      "Claude creará un plan de tareas para los próximos 7 días basado en tus metas. ¿Continuar?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Generar",
          onPress: async () => {
            setCargando(true);
            try {
              const plan = await generarPlanSemanal(metas, tareas, apiKey);
              for (const dia of plan) {
                for (let i = 0; i < dia.tareas.length; i++) {
                  agregarTarea({
                    titulo: dia.tareas[i],
                    completada: false,
                    prioridad: i === 0 ? "alta" : i === 1 ? "media" : "baja",
                    fecha: dia.fecha,
                  });
                }
              }
              Alert.alert("¡Listo!", "Tu semana ha sido planificada por Claude.");
            } catch (e: any) {
              Alert.alert("Error", e.message || "No se pudo generar el plan.");
            } finally {
              setCargando(false);
            }
          },
        },
      ]
    );
  };

  const contarPorDia = (fecha: string) =>
    tareas.filter((t) => t.fecha === fecha).length;

  const completadasPorDia = (fecha: string) =>
    tareas.filter((t) => t.fecha === fecha && t.completada).length;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.titulo}>Semana</Text>
        <TouchableOpacity
          style={styles.btnGenerar}
          onPress={handleGenerarSemana}
          disabled={cargando}
        >
          {cargando ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.btnGenerarText}>✨ Generar semana</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Selector de días */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.diasScroll}
        contentContainerStyle={styles.diasContent}
      >
        {dias.map((d) => {
          const total = contarPorDia(d.fecha);
          const comp = completadasPorDia(d.fecha);
          const seleccionado = diaSeleccionado === d.fecha;
          return (
            <TouchableOpacity
              key={d.fecha}
              style={[
                styles.diaBtn,
                seleccionado && styles.diaBtnActivo,
                d.esHoy && !seleccionado && styles.diaBtnHoy,
              ]}
              onPress={() => setDiaSeleccionado(d.fecha)}
            >
              <Text
                style={[styles.diaNom, seleccionado && styles.diaTextoActivo]}
              >
                {d.dia}
              </Text>
              <Text
                style={[styles.diaNum, seleccionado && styles.diaTextoActivo]}
              >
                {d.num}
              </Text>
              <Text
                style={[styles.diaMes, seleccionado && styles.diaTextoActivo]}
              >
                {d.mes}
              </Text>
              {total > 0 && (
                <View
                  style={[
                    styles.diaBadge,
                    seleccionado && styles.diaBadgeActivo,
                  ]}
                >
                  <Text
                    style={[
                      styles.diaBadgeText,
                      seleccionado && styles.diaBadgeTextActivo,
                    ]}
                  >
                    {comp}/{total}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Tareas del día seleccionado */}
      <View style={styles.seccionTitulo}>
        <Text style={styles.seccionTituloText}>
          {dias.find((d) => d.fecha === diaSeleccionado)?.esHoy
            ? "Hoy"
            : dias.find((d) => d.fecha === diaSeleccionado)?.dia}
          {" · "}{tareasDelDia.length} tarea{tareasDelDia.length !== 1 ? "s" : ""}
        </Text>
      </View>

      <ScrollView
        style={styles.lista}
        contentContainerStyle={styles.listaContent}
        showsVerticalScrollIndicator={false}
      >
        {tareasDelDia.length === 0 ? (
          <View style={styles.vacio}>
            <Text style={styles.vacioEmoji}>📅</Text>
            <Text style={styles.vacioTxt}>Sin tareas este día</Text>
            <Text style={styles.vacioSub}>
              Usa "Generar semana" para que Claude planifique
            </Text>
          </View>
        ) : (
          tareasDelDia.map((tarea) => {
            const COLORES: Record<string, string> = {
              alta: "#ef4444",
              media: "#f59e0b",
              baja: "#10b981",
            };
            return (
              <View key={tarea.id} style={styles.tareaRow}>
                <TouchableOpacity
                  onPress={() => toggleTarea(tarea.id)}
                  style={[
                    styles.check,
                    tarea.completada && {
                      backgroundColor: COLORES[tarea.prioridad],
                      borderColor: COLORES[tarea.prioridad],
                    },
                    !tarea.completada && {
                      borderColor: COLORES[tarea.prioridad],
                    },
                  ]}
                >
                  {tarea.completada && (
                    <Text style={styles.checkMark}>✓</Text>
                  )}
                </TouchableOpacity>
                <View style={styles.tareaInfo}>
                  <Text
                    style={[
                      styles.tareaTitulo,
                      tarea.completada && styles.tareaCompletada,
                    ]}
                    numberOfLines={2}
                  >
                    {tarea.titulo}
                  </Text>
                  <View
                    style={[
                      styles.prioTag,
                      { backgroundColor: COLORES[tarea.prioridad] + "22" },
                    ]}
                  >
                    <Text
                      style={[
                        styles.prioTagText,
                        { color: COLORES[tarea.prioridad] },
                      ]}
                    >
                      {tarea.prioridad}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => eliminarTarea(tarea.id)}
                  style={styles.btnDel}
                >
                  <Text style={styles.btnDelText}>✕</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f8fafc" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  titulo: { fontSize: 26, fontWeight: "800", color: "#111827" },
  btnGenerar: {
    backgroundColor: "#6366f1",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    minWidth: 130,
    alignItems: "center",
  },
  btnGenerarText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  diasScroll: { maxHeight: 110 },
  diasContent: { paddingHorizontal: 12, gap: 8, paddingBottom: 12 },
  diaBtn: {
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: "#fff",
    minWidth: 60,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  diaBtnActivo: { backgroundColor: "#6366f1" },
  diaBtnHoy: { borderWidth: 2, borderColor: "#6366f1" },
  diaNom: { fontSize: 11, fontWeight: "600", color: "#9ca3af" },
  diaNum: { fontSize: 18, fontWeight: "800", color: "#111827", lineHeight: 24 },
  diaMes: { fontSize: 10, color: "#9ca3af" },
  diaTextoActivo: { color: "#fff" },
  diaBadge: {
    marginTop: 4,
    backgroundColor: "#e0e7ff",
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  diaBadgeActivo: { backgroundColor: "rgba(255,255,255,0.25)" },
  diaBadgeText: { fontSize: 9, fontWeight: "700", color: "#6366f1" },
  diaBadgeTextActivo: { color: "#fff" },
  seccionTitulo: { paddingHorizontal: 20, paddingVertical: 8 },
  seccionTituloText: { fontSize: 16, fontWeight: "700", color: "#374151" },
  lista: { flex: 1 },
  listaContent: { paddingHorizontal: 16, paddingBottom: 40 },
  vacio: { alignItems: "center", marginTop: 60 },
  vacioEmoji: { fontSize: 48, marginBottom: 10 },
  vacioTxt: { fontSize: 17, fontWeight: "700", color: "#374151" },
  vacioSub: {
    fontSize: 13,
    color: "#9ca3af",
    marginTop: 6,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  tareaRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginVertical: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  checkMark: { color: "#fff", fontSize: 13, fontWeight: "bold" },
  tareaInfo: { flex: 1 },
  tareaTitulo: { fontSize: 14, fontWeight: "600", color: "#1f2937" },
  tareaCompletada: {
    textDecorationLine: "line-through",
    color: "#9ca3af",
  },
  prioTag: {
    alignSelf: "flex-start",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginTop: 3,
  },
  prioTagText: { fontSize: 10, fontWeight: "600" },
  btnDel: { padding: 4 },
  btnDelText: { color: "#d1d5db", fontSize: 14 },
});
