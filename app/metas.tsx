import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStore, Meta } from "../store/useStore";
import MetaCard from "../components/MetaCard";

const HOY = new Date().toISOString().split("T")[0];

const COLORES_PRESET = [
  "#6366f1", "#8b5cf6", "#ec4899", "#ef4444",
  "#f59e0b", "#10b981", "#06b6d4", "#3b82f6",
];

const ICONOS_PRESET = [
  "🎯", "💪", "📚", "🏃", "🧘", "💡", "🎨", "💻",
  "🌱", "⭐", "🔥", "🏆", "🎵", "✍️", "🤝", "🌍",
];

export default function MetasScreen() {
  const {
    metas,
    habitos,
    agregarMeta,
    actualizarProgreso,
    marcarHabitoHoy,
    eliminarMeta,
  } = useStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [colorSeleccionado, setColorSeleccionado] = useState(COLORES_PRESET[0]);
  const [iconoSeleccionado, setIconoSeleccionado] = useState(ICONOS_PRESET[0]);

  const completadaHoy = (metaId: string) =>
    habitos.some((h) => h.metaId === metaId && h.fecha === HOY && h.completado);

  const totalRachaMaxima = metas.reduce((acc, m) => Math.max(acc, m.rachaMaxima), 0);
  const metasActivas = metas.filter((m) => m.progreso < 100).length;
  const completadasHoy = metas.filter((m) => completadaHoy(m.id)).length;

  const handleAgregar = () => {
    if (!titulo.trim()) return;
    agregarMeta({
      titulo: titulo.trim(),
      descripcion: descripcion.trim() || undefined,
      progreso: 0,
      color: colorSeleccionado,
      icono: iconoSeleccionado,
      ultimaCompletada: undefined,
      rachaMaxima: 0,
    });
    setTitulo("");
    setDescripcion("");
    setColorSeleccionado(COLORES_PRESET[0]);
    setIconoSeleccionado(ICONOS_PRESET[0]);
    setModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.titulo}>Metas & Hábitos</Text>
        <TouchableOpacity
          style={styles.btnNueva}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.btnNuevaText}>+ Nueva meta</Text>
        </TouchableOpacity>
      </View>

      {/* Stats rápidas */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{metas.length}</Text>
          <Text style={styles.statLabel}>Metas totales</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNum, { color: "#10b981" }]}>{metasActivas}</Text>
          <Text style={styles.statLabel}>En progreso</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNum, { color: "#f59e0b" }]}>{completadasHoy}</Text>
          <Text style={styles.statLabel}>Hoy ✓</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNum, { color: "#ef4444" }]}>
            🔥{totalRachaMaxima}
          </Text>
          <Text style={styles.statLabel}>Racha máx.</Text>
        </View>
      </View>

      <ScrollView
        style={styles.lista}
        contentContainerStyle={styles.listaContent}
        showsVerticalScrollIndicator={false}
      >
        {metas.length === 0 ? (
          <View style={styles.vacio}>
            <Text style={styles.vacioEmoji}>🎯</Text>
            <Text style={styles.vacioTxt}>Sin metas aún</Text>
            <Text style={styles.vacioSub}>
              Define tus metas y construye hábitos ganadores
            </Text>
          </View>
        ) : (
          metas.map((meta) => (
            <MetaCard
              key={meta.id}
              meta={meta}
              onActualizarProgreso={(p) => actualizarProgreso(meta.id, p)}
              onMarcarHoy={() => marcarHabitoHoy(meta.id)}
              onEliminar={() => eliminarMeta(meta.id)}
              completadaHoy={completadaHoy(meta.id)}
            />
          ))
        )}
      </ScrollView>

      {/* Modal nueva meta */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <ScrollView>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitulo}>Nueva meta</Text>

              <TextInput
                style={styles.input}
                placeholder="Nombre de la meta"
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

              {/* Selector de icono */}
              <Text style={styles.selectorLabel}>Icono</Text>
              <View style={styles.iconosGrid}>
                {ICONOS_PRESET.map((ico) => (
                  <TouchableOpacity
                    key={ico}
                    style={[
                      styles.icoBtn,
                      iconoSeleccionado === ico && {
                        backgroundColor: colorSeleccionado + "33",
                        borderColor: colorSeleccionado,
                      },
                    ]}
                    onPress={() => setIconoSeleccionado(ico)}
                  >
                    <Text style={styles.icoText}>{ico}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Selector de color */}
              <Text style={styles.selectorLabel}>Color</Text>
              <View style={styles.coloresRow}>
                {COLORES_PRESET.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[
                      styles.colorBtn,
                      { backgroundColor: c },
                      colorSeleccionado === c && styles.colorBtnActivo,
                    ]}
                    onPress={() => setColorSeleccionado(c)}
                  >
                    {colorSeleccionado === c && (
                      <Text style={styles.colorCheck}>✓</Text>
                    )}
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
                  style={[
                    styles.btnCrear,
                    { backgroundColor: colorSeleccionado },
                    !titulo.trim() && styles.btnDeshabilitado,
                  ]}
                  onPress={handleAgregar}
                  disabled={!titulo.trim()}
                >
                  <Text style={styles.btnCrearText}>Crear meta</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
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
  titulo: { fontSize: 26, fontWeight: "800", color: "#111827" },
  btnNueva: {
    backgroundColor: "#6366f1",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
  },
  btnNuevaText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  statNum: { fontSize: 20, fontWeight: "800", color: "#6366f1" },
  statLabel: { fontSize: 10, color: "#9ca3af", marginTop: 2, textAlign: "center" },
  lista: { flex: 1 },
  listaContent: { paddingHorizontal: 16, paddingBottom: 40 },
  vacio: { alignItems: "center", marginTop: 80 },
  vacioEmoji: { fontSize: 52, marginBottom: 12 },
  vacioTxt: { fontSize: 18, fontWeight: "700", color: "#374151" },
  vacioSub: {
    fontSize: 13,
    color: "#9ca3af",
    marginTop: 6,
    textAlign: "center",
    paddingHorizontal: 30,
  },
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
  selectorLabel: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 8 },
  iconosGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  icoBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  icoText: { fontSize: 22 },
  coloresRow: { flexDirection: "row", gap: 10, marginBottom: 20 },
  colorBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  colorBtnActivo: {
    transform: [{ scale: 1.2 }],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  colorCheck: { color: "#fff", fontSize: 14, fontWeight: "bold" },
  modalBtns: { flexDirection: "row", gap: 12 },
  btnCancelar: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
  },
  btnCancelarText: { fontSize: 15, fontWeight: "600", color: "#6b7280" },
  btnCrear: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  btnDeshabilitado: { opacity: 0.4 },
  btnCrearText: { fontSize: 15, fontWeight: "700", color: "#fff" },
});
