import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Mensaje } from "../store/useStore";

interface Props {
  mensaje: Mensaje;
}

export default function ChatBurbuja({ mensaje }: Props) {
  const esUsuario = mensaje.rol === "user";
  const hora = new Date(mensaje.timestamp).toLocaleTimeString("es", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <View
      style={[
        styles.fila,
        esUsuario ? styles.filaUsuario : styles.filaAsistente,
      ]}
    >
      {!esUsuario && (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>🤖</Text>
        </View>
      )}
      <View
        style={[
          styles.burbuja,
          esUsuario ? styles.burbujaUsuario : styles.burbujaAsistente,
        ]}
      >
        <Text
          style={[
            styles.texto,
            esUsuario ? styles.textoUsuario : styles.textoAsistente,
          ]}
        >
          {mensaje.contenido}
        </Text>
        <Text
          style={[
            styles.hora,
            esUsuario ? styles.horaUsuario : styles.horaAsistente,
          ]}
        >
          {hora}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: "row",
    marginVertical: 4,
    paddingHorizontal: 12,
  },
  filaUsuario: {
    justifyContent: "flex-end",
  },
  filaAsistente: {
    justifyContent: "flex-start",
    alignItems: "flex-end",
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#e0e7ff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    marginBottom: 4,
  },
  avatarText: {
    fontSize: 16,
  },
  burbuja: {
    maxWidth: "78%",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  burbujaUsuario: {
    backgroundColor: "#6366f1",
    borderBottomRightRadius: 4,
  },
  burbujaAsistente: {
    backgroundColor: "#fff",
    borderBottomLeftRadius: 4,
  },
  texto: {
    fontSize: 15,
    lineHeight: 21,
  },
  textoUsuario: {
    color: "#fff",
  },
  textoAsistente: {
    color: "#1f2937",
  },
  hora: {
    fontSize: 10,
    marginTop: 4,
  },
  horaUsuario: {
    color: "rgba(255,255,255,0.65)",
    textAlign: "right",
  },
  horaAsistente: {
    color: "#9ca3af",
  },
});
