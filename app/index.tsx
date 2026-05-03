import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStore, Tarea, Priority } from "../store/useStore";
import TareaCard from "../components/TareaCard";
import { organizarTareasConIA } from "../lib/claude";

const HOY = new Date().toISOString().split("T")[0];

const DIAS_ES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MESES_ES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

function fechaFormateada(): string {
  const d = new Date();
  return `${DIAS_ES[d.getDay()]}, ${d.getDate()} de ${MESES_ES[d.getMonth()]}`;
}

export default function AgendaScreen() {
  const { tareas, agregarTarea, toggleTarea, eliminarTarea, reordenarTareas, apiKey } =
    useStore();

  const tareasHoy = tareas
    .filter((t) => t.fecha === HOY)
    .sort((a, b) => a.orden - b.orden);

  const completadas = tareasHoy.filter((t) => t.completada).length;
  const progreso = tareasHoy.length > 0 ? (completadas / tareasHoy.length) * 100 : 0;

  const [modalVisible, setModalVisible] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [prioridad, setPrioridad] = useState<Priority>("media");
  const [cargandoIA, setCargandoIA] = useState(false);

  const handleAgregar = () => {
    if (!titulo.trim()) return;
    agregarTarea({
      titulo: titulo.trim(),
      descripcion: descripcion.trim() || undefined,
      completada: false,
      prioridad,
      fecha: HOY,
    });
    setTitulo("");
    setDescripcion("");
    setPrioridad("media");
    setModalVisible(false);
  };

  const handleOrganizarIA = async () => {
    if (!apiKey) {
      Alert.alert(
        "API Key requerida",
        "Ve a la pestaña Coach y configura tu API Key de Anthropic."
      );
      return;
    }
    if (tareasHoy.filter((t) => !t.completada).length < 2) {
      Alert.alert("Sin suficientes tareas", "Agrega al menos 2 tareas pendientes.");
      return;
    }
    setCargandoIA(true);
    try {
      const reordenadas = await organizarTareasConIA(tareasHoy, apiKey);
      const otrasF = tareas.filter((t) => t.fecha !== HOY);
      reordenarTareas([...reordenadas, ...otrasF]);
    } catch (e: any) {
      Alert.alert("Error", e.message || "No se pudo conectar con Claude.");
    } finally {
      setCargandoIA(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.fecha}>{fechaFormateada()}</Text>
          <Text style={styles.subtitulo}>
            {completadas}/{tareasHoy.length} tareas completadas
          </Text>
        </View>
        <TouchableOpacity style={styles.btnIA} onPress={handleOrganizarIA} disabled={cargandoIA}>
          {cargandoIA ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.btnIAText}>✨ Organizar</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Barra de progreso */}
      {tareasHoy.length > 0 && (
        <View style={styles.barraWrap}>
          <View style={styles.barraFondo}>
            <View style={[styles.barraRelleno, { width: `${progreso}%` }]} />
          </View>
          <Text style={styles.barraPct}>{Math.round(progreso)}%</Text>
        </View>
      )}

      {/* Lista de tareas */}
      <ScrollView
        style={styles.lista}
        contentContainerStyle={styles.listaContent}
        showsVerticalScrollIndicator={false}
      >
        {tareasHoy.length === 0 ? (
          <View style={styles.vacio}>
            <Text style={styles.vacioEmoji}>📋</Text>
            <Text style={styles.vacioTxt}>Sin tareas para hoy</Text>
            <Text style={styles.vacioSub}>Toca + para agregar una tarea</Text>
          </View>
        ) : (
          tareasHoy.map((tarea) => (
            <TareaCard
              key={tarea.id}
              tarea={tarea}
              onToggle={() => toggleTarea(tarea.id)}
              onEliminar={() => eliminarTarea(tarea.id)}
            />
          ))
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Modal agregar tarea */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitulo}>Nueva tarea</Text>

            <TextInput
              style={styles.input}
              placeholder="¿Qué necesitas hacer?"
              placeholderTextColor="#9ca3af"
              value={titulo}
              onChangeText={setTitulo}
              autoFocus
            />
            <TextInput
              style={[styles.input, styles.inputMulti]}
              placeholder="Descripción (opcional)"
              placeholderTextColor="#9ca3af"
              value={descripcion}
              onChangeText={setDescripcion}
              multiline
              numberOfLines={2}
            />

            <Text style={styles.labelPrioridad}>Prioridad</Text>
            <View style={styles.prioridadRow}>
              {(["alta", "media", "baja"] as Priority[]).map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.prioridadBtn,
                    prioridad === p && styles.prioridadBtnActivo,
                    prioridad === p && {
                      backgroundColor:
                        p === "alta" ? "#ef4444" : p === "media" ? "#f59e0b" : "#10b981",
                    },
                  ]}
                  onPress={() => setPrioridad(p)}
                >
                  <Text
                    style={[
                      styles.prioridadBtnText,
                      prioridad === p && styles.prioridadBtnTextActivo,
                    ]}
                  >
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.btnCancelar}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.btnCancelarText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btnAgregar, !titulo.trim() && styles.btnDeshabilitado]}
                onPress={handleAgregar}
                disabled={!titulo.trim()}
              >
                <Text style={styles.btnAgregarText}>Agregar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  fecha: { fontSize: 22, fontWeight: "800", color: "#111827" },
  subtitulo: { fontSize: 13, color: "#6b7280", marginTop: 2 },
  btnIA: {
    backgroundColor: "#6366f1",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 100,
    alignItems: "center",
  },
  btnIAText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  barraWrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  barraFondo: {
    flex: 1,
    height: 6,
    backgroundColor: "#e5e7eb",
    borderRadius: 3,
    overflow: "hidden",
  },
  barraRelleno: {
    height: 6,
    backgroundColor: "#6366f1",
    borderRadius: 3,
  },
  barraPct: { marginLeft: 10, fontSize: 12, fontWeight: "700", color: "#6366f1" },
  lista: { flex: 1 },
  listaContent: { paddingHorizontal: 16, paddingBottom: 100 },
  vacio: { alignItems: "center", marginTop: 80 },
  vacioEmoji: { fontSize: 52, marginBottom: 12 },
  vacioTxt: { fontSize: 18, fontWeight: "700", color: "#374151" },
  vacioSub: { fontSize: 14, color: "#9ca3af", marginTop: 6 },
  fab: {
    position: "absolute",
    bottom: 30,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#6366f1",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: { color: "#fff", fontSize: 28, fontWeight: "300", lineHeight: 32 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitulo: { fontSize: 20, fontWeight: "800", color: "#111827", marginBottom: 16 },
  input: {
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: "#111827",
    marginBottom: 12,
  },
  inputMulti: { height: 72, textAlignVertical: "top" },
  labelPrioridad: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 8 },
  prioridadRow: { flexDirection: "row", gap: 8, marginBottom: 20 },
  prioridadBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
  },
  prioridadBtnActivo: {},
  prioridadBtnText: { fontSize: 13, fontWeight: "600", color: "#6b7280" },
  prioridadBtnTextActivo: { color: "#fff" },
  modalBtns: { flexDirection: "row", gap: 12 },
  btnCancelar: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
  },
  btnCancelarText: { fontSize: 15, fontWeight: "600", color: "#6b7280" },
  btnAgregar: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#6366f1",
    alignItems: "center",
  },
  btnDeshabilitado: { opacity: 0.4 },
  btnAgregarText: { fontSize: 15, fontWeight: "700", color: "#fff" },
});
