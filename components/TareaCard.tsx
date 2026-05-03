import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from "react-native";
import { Tarea, Priority } from "../store/useStore";

interface Props {
  tarea: Tarea;
  onToggle: () => void;
  onEliminar: () => void;
}

const PRIORIDAD_CONFIG: Record<Priority, { color: string; label: string; bg: string }> = {
  alta: { color: "#ef4444", label: "Alta", bg: "#fef2f2" },
  media: { color: "#f59e0b", label: "Media", bg: "#fffbeb" },
  baja: { color: "#10b981", label: "Baja", bg: "#f0fdf4" },
};

export default function TareaCard({ tarea, onToggle, onEliminar }: Props) {
  const config = PRIORIDAD_CONFIG[tarea.prioridad];

  return (
    <View style={[styles.card, tarea.completada && styles.cardCompletada]}>
      <TouchableOpacity onPress={onToggle} style={styles.checkbox}>
        <View
          style={[
            styles.checkCircle,
            tarea.completada && styles.checkCircleActive,
          ]}
        >
          {tarea.completada && <Text style={styles.checkMark}>✓</Text>}
        </View>
      </TouchableOpacity>

      <View style={styles.contenido}>
        <Text
          style={[styles.titulo, tarea.completada && styles.tituloCompletado]}
          numberOfLines={2}
        >
          {tarea.titulo}
        </Text>
        {tarea.descripcion ? (
          <Text style={styles.descripcion} numberOfLines={1}>
            {tarea.descripcion}
          </Text>
        ) : null}
        <View
          style={[styles.badge, { backgroundColor: config.bg }]}
        >
          <View
            style={[styles.badgeDot, { backgroundColor: config.color }]}
          />
          <Text style={[styles.badgeText, { color: config.color }]}>
            {config.label}
          </Text>
        </View>
      </View>

      <TouchableOpacity onPress={onEliminar} style={styles.btnEliminar}>
        <Text style={styles.btnEliminarText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginVertical: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  cardCompletada: {
    opacity: 0.55,
    backgroundColor: "#f9fafb",
  },
  checkbox: {
    marginRight: 12,
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: "#6366f1",
    alignItems: "center",
    justifyContent: "center",
  },
  checkCircleActive: {
    backgroundColor: "#6366f1",
    borderColor: "#6366f1",
  },
  checkMark: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  contenido: {
    flex: 1,
  },
  titulo: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 2,
  },
  tituloCompletado: {
    textDecorationLine: "line-through",
    color: "#9ca3af",
  },
  descripcion: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 4,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  btnEliminar: {
    padding: 6,
    marginLeft: 8,
  },
  btnEliminarText: {
    color: "#d1d5db",
    fontSize: 16,
    fontWeight: "bold",
  },
});
