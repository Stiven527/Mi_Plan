import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Meta } from "../store/useStore";

interface Props {
  meta: Meta;
  onActualizarProgreso: (progreso: number) => void;
  onMarcarHoy: () => void;
  onEliminar: () => void;
  completadaHoy: boolean;
}

export default function MetaCard({
  meta,
  onActualizarProgreso,
  onMarcarHoy,
  onEliminar,
  completadaHoy,
}: Props) {
  const progresoClampado = Math.min(100, Math.max(0, meta.progreso));

  return (
    <View style={[styles.card, { borderLeftColor: meta.color }]}>
      <View style={styles.encabezado}>
        <View style={styles.iconoWrap}>
          <Text style={styles.icono}>{meta.icono}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.titulo} numberOfLines={1}>
            {meta.titulo}
          </Text>
          {meta.descripcion ? (
            <Text style={styles.desc} numberOfLines={1}>
              {meta.descripcion}
            </Text>
          ) : null}
        </View>
        <TouchableOpacity onPress={onEliminar} style={styles.btnDel}>
          <Text style={styles.btnDelText}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* Barra de progreso */}
      <View style={styles.barraWrap}>
        <View style={styles.barraFondo}>
          <View
            style={[
              styles.barraRelleno,
              { width: `${progresoClampado}%`, backgroundColor: meta.color },
            ]}
          />
        </View>
        <Text style={styles.porciento}>{progresoClampado}%</Text>
      </View>

      {/* Controles de progreso */}
      <View style={styles.controles}>
        <TouchableOpacity
          style={styles.btnProg}
          onPress={() => onActualizarProgreso(meta.progreso - 10)}
        >
          <Text style={styles.btnProgText}>−10</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.btnProg}
          onPress={() => onActualizarProgreso(meta.progreso + 10)}
        >
          <Text style={styles.btnProgText}>+10</Text>
        </TouchableOpacity>

        {/* Racha */}
        <View style={styles.racha}>
          <Text style={styles.rachaIcon}>🔥</Text>
          <Text style={styles.rachaNum}>{meta.rachaActual}</Text>
          <Text style={styles.rachaLabel}> racha</Text>
        </View>

        <TouchableOpacity
          style={[
            styles.btnHoy,
            completadaHoy && styles.btnHoyActivo,
            { borderColor: meta.color },
          ]}
          onPress={onMarcarHoy}
          disabled={completadaHoy}
        >
          <Text
            style={[
              styles.btnHoyText,
              completadaHoy
                ? { color: "#fff" }
                : { color: meta.color },
            ]}
          >
            {completadaHoy ? "✓ Hoy" : "Marcar hoy"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginVertical: 6,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  encabezado: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  iconoWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  icono: {
    fontSize: 20,
  },
  info: {
    flex: 1,
  },
  titulo: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  desc: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 1,
  },
  btnDel: {
    padding: 4,
  },
  btnDelText: {
    color: "#d1d5db",
    fontSize: 16,
  },
  barraWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  barraFondo: {
    flex: 1,
    height: 8,
    backgroundColor: "#f3f4f6",
    borderRadius: 4,
    overflow: "hidden",
  },
  barraRelleno: {
    height: 8,
    borderRadius: 4,
  },
  porciento: {
    marginLeft: 10,
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
    width: 36,
    textAlign: "right",
  },
  controles: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  btnProg: {
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  btnProgText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  racha: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  rachaIcon: {
    fontSize: 14,
  },
  rachaNum: {
    fontSize: 14,
    fontWeight: "700",
    color: "#f59e0b",
    marginLeft: 2,
  },
  rachaLabel: {
    fontSize: 12,
    color: "#9ca3af",
  },
  btnHoy: {
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  btnHoyActivo: {
    backgroundColor: "#10b981",
    borderColor: "#10b981",
  },
  btnHoyText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
