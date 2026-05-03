import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStore } from "../store/useStore";
import ChatBurbuja from "../components/ChatBurbuja";
import { chatCoach } from "../lib/claude";

const PROMPTS_RAPIDOS = [
  "¿Cómo puedo ser más productivo?",
  "Ayúdame a priorizar mis tareas",
  "¿Cómo evitar la procrastinación?",
  "Dame un plan de acción para hoy",
];

export default function CoachScreen() {
  const { mensajes, agregarMensaje, limpiarChat, apiKey, setApiKey, tareas, metas } =
    useStore();

  const [input, setInput] = useState("");
  const [cargando, setCargando] = useState(false);
  const [modalApiKey, setModalApiKey] = useState(false);
  const [keyInput, setKeyInput] = useState(apiKey);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (mensajes.length > 0) {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [mensajes.length]);

  const handleEnviar = async (texto?: string) => {
    const msg = (texto || input).trim();
    if (!msg) return;

    if (!apiKey) {
      setModalApiKey(true);
      return;
    }

    setInput("");
    agregarMensaje({ rol: "user", contenido: msg });

    setCargando(true);
    let respuesta = "";
    const msgId =
      "__streaming__" + Date.now();

    // Agrega un mensaje temporal del asistente para streaming
    agregarMensaje({ rol: "assistant", contenido: "..." });

    try {
      const historial = [
        ...mensajes.map((m) => ({
          role: m.rol,
          content: m.contenido,
        })),
        { role: "user" as const, content: msg },
      ];

      // Contexto del usuario
      const tareasHoy = tareas.filter(
        (t) => t.fecha === new Date().toISOString().split("T")[0] && !t.completada
      );
      const contexto =
        tareasHoy.length > 0 || metas.length > 0
          ? `\n\n[Contexto del usuario: ${tareasHoy.length} tareas pendientes hoy, ${metas.length} metas activas]`
          : "";

      if (historial.length === 1) {
        historial[0].content += contexto;
      }

      await chatCoach(historial, apiKey, (chunk) => {
        respuesta += chunk;
        // Actualiza el último mensaje del asistente (streaming)
        useStore.setState((state) => {
          const msgs = [...state.mensajes];
          const ultimo = msgs[msgs.length - 1];
          if (ultimo && ultimo.rol === "assistant") {
            msgs[msgs.length - 1] = { ...ultimo, contenido: respuesta };
          }
          return { mensajes: msgs };
        });
        scrollRef.current?.scrollToEnd({ animated: false });
      });
    } catch (e: any) {
      // Reemplaza el mensaje de "..." con el error
      useStore.setState((state) => {
        const msgs = [...state.mensajes];
        const ultimo = msgs[msgs.length - 1];
        if (ultimo && ultimo.rol === "assistant" && ultimo.contenido === "...") {
          msgs[msgs.length - 1] = {
            ...ultimo,
            contenido: "Error al conectar con Claude. Verifica tu API Key.",
          };
        }
        return { mensajes: msgs };
      });
    } finally {
      setCargando(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.titulo}>Coach IA</Text>
          <Text style={styles.subtitulo}>Powered by Claude</Text>
        </View>
        <View style={styles.headerBtns}>
          <TouchableOpacity
            style={styles.btnApiKey}
            onPress={() => {
              setKeyInput(apiKey);
              setModalApiKey(true);
            }}
          >
            <Text style={styles.btnApiKeyText}>
              {apiKey ? "🔑 Key ✓" : "🔑 API Key"}
            </Text>
          </TouchableOpacity>
          {mensajes.length > 0 && (
            <TouchableOpacity
              style={styles.btnLimpiar}
              onPress={() =>
                Alert.alert("Limpiar chat", "¿Borrar toda la conversación?", [
                  { text: "Cancelar", style: "cancel" },
                  { text: "Borrar", style: "destructive", onPress: limpiarChat },
                ])
              }
            >
              <Text style={styles.btnLimpiarText}>🗑</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Chat */}
      <ScrollView
        ref={scrollRef}
        style={styles.chat}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
      >
        {mensajes.length === 0 ? (
          <View style={styles.bienvenida}>
            <Text style={styles.bienvenidaEmoji}>🤖</Text>
            <Text style={styles.bienvenidaTitulo}>Hola, soy tu Coach IA</Text>
            <Text style={styles.bienvenidaDesc}>
              Estoy aquí para ayudarte a ser más productivo, organizar tus tareas y
              alcanzar tus metas. ¿En qué puedo ayudarte hoy?
            </Text>
            <View style={styles.promptsRapidos}>
              {PROMPTS_RAPIDOS.map((p) => (
                <TouchableOpacity
                  key={p}
                  style={styles.promptBtn}
                  onPress={() => handleEnviar(p)}
                >
                  <Text style={styles.promptText}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          mensajes.map((msg) => <ChatBurbuja key={msg.id} mensaje={msg} />)
        )}
        {cargando && mensajes.length === 0 && (
          <View style={styles.cargandoWrap}>
            <ActivityIndicator size="small" color="#6366f1" />
          </View>
        )}
      </ScrollView>

      {/* Input */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <View style={styles.inputArea}>
          <TextInput
            style={styles.input}
            placeholder="Escribe un mensaje..."
            placeholderTextColor="#9ca3af"
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
            onSubmitEditing={() => handleEnviar()}
          />
          <TouchableOpacity
            style={[
              styles.btnEnviar,
              (!input.trim() || cargando) && styles.btnEnviarDeshabilitado,
            ]}
            onPress={() => handleEnviar()}
            disabled={!input.trim() || cargando}
          >
            {cargando ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.btnEnviarText}>↑</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Modal API Key */}
      <Modal visible={modalApiKey} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitulo}>🔑 API Key de Anthropic</Text>
            <Text style={styles.modalDesc}>
              Ingresa tu API Key de Anthropic para habilitar el coach IA.
              {"\n"}Obtén una en console.anthropic.com
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="sk-ant-..."
              placeholderTextColor="#9ca3af"
              value={keyInput}
              onChangeText={setKeyInput}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.btnCancelar}
                onPress={() => setModalApiKey(false)}
              >
                <Text style={styles.btnCancelarText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.btnGuardar,
                  !keyInput.trim() && styles.btnDeshabilitado,
                ]}
                onPress={() => {
                  setApiKey(keyInput.trim());
                  setModalApiKey(false);
                }}
                disabled={!keyInput.trim()}
              >
                <Text style={styles.btnGuardarText}>Guardar</Text>
              </TouchableOpacity>
            </View>
            {apiKey ? (
              <TouchableOpacity
                style={styles.btnEliminarKey}
                onPress={() => {
                  setApiKey("");
                  setKeyInput("");
                  setModalApiKey(false);
                }}
              >
                <Text style={styles.btnEliminarKeyText}>Eliminar API Key guardada</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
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
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  titulo: { fontSize: 22, fontWeight: "800", color: "#111827" },
  subtitulo: { fontSize: 12, color: "#9ca3af" },
  headerBtns: { flexDirection: "row", gap: 8 },
  btnApiKey: {
    backgroundColor: "#e0e7ff",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  btnApiKeyText: { fontSize: 12, fontWeight: "600", color: "#6366f1" },
  btnLimpiar: {
    backgroundColor: "#fef2f2",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  btnLimpiarText: { fontSize: 14 },
  chat: { flex: 1 },
  chatContent: { paddingVertical: 16, paddingBottom: 24 },
  bienvenida: { alignItems: "center", padding: 24 },
  bienvenidaEmoji: { fontSize: 56, marginBottom: 12 },
  bienvenidaTitulo: { fontSize: 20, fontWeight: "800", color: "#111827", marginBottom: 8 },
  bienvenidaDesc: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
  promptsRapidos: { width: "100%", gap: 8 },
  promptBtn: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  promptText: { fontSize: 14, color: "#374151", fontWeight: "500" },
  cargandoWrap: { alignItems: "center", marginTop: 20 },
  inputArea: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: 12,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: "#111827",
    maxHeight: 100,
  },
  btnEnviar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#6366f1",
    alignItems: "center",
    justifyContent: "center",
  },
  btnEnviarDeshabilitado: { backgroundColor: "#c7d2fe" },
  btnEnviarText: { color: "#fff", fontSize: 20, fontWeight: "700" },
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
  modalTitulo: { fontSize: 20, fontWeight: "800", color: "#111827", marginBottom: 8 },
  modalDesc: { fontSize: 13, color: "#6b7280", lineHeight: 18, marginBottom: 16 },
  modalInput: {
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: "#111827",
    marginBottom: 16,
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
  },
  modalBtns: { flexDirection: "row", gap: 12, marginBottom: 12 },
  btnCancelar: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
  },
  btnCancelarText: { fontSize: 15, fontWeight: "600", color: "#6b7280" },
  btnGuardar: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#6366f1",
    alignItems: "center",
  },
  btnDeshabilitado: { opacity: 0.4 },
  btnGuardarText: { fontSize: 15, fontWeight: "700", color: "#fff" },
  btnEliminarKey: { alignItems: "center", padding: 8 },
  btnEliminarKeyText: { fontSize: 13, color: "#ef4444" },
});

