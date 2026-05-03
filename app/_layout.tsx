import { Tabs } from "expo-router";
import { View, Text, StyleSheet, Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

interface TabIconProps {
  emoji: string;
  label: string;
  focused: boolean;
  color: string;
}

function TabIcon({ emoji, label, focused, color }: TabIconProps) {
  return (
    <View style={[styles.tabItem, focused && styles.tabItemFocused]}>
      <Text style={styles.tabEmoji}>{emoji}</Text>
      <Text style={[styles.tabLabel, focused && { color }]}>{label}</Text>
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: "#6366f1",
          tabBarInactiveTintColor: "#9ca3af",
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Hoy",
            tabBarIcon: ({ focused, color }) => (
              <TabIcon emoji="📋" label="Hoy" focused={focused} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="semanal"
          options={{
            title: "Semana",
            tabBarIcon: ({ focused, color }) => (
              <TabIcon emoji="📅" label="Semana" focused={focused} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="metas"
          options={{
            title: "Metas",
            tabBarIcon: ({ focused, color }) => (
              <TabIcon emoji="🎯" label="Metas" focused={focused} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="enfoque"
          options={{
            title: "Enfoque",
            tabBarIcon: ({ focused, color }) => (
              <TabIcon emoji="🍅" label="Enfoque" focused={focused} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="coach"
          options={{
            title: "Coach",
            tabBarIcon: ({ focused, color }) => (
              <TabIcon emoji="🤖" label="Coach" focused={focused} color={color} />
            ),
          }}
        />
      </Tabs>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
    height: Platform.OS === "ios" ? 84 : 68,
    paddingBottom: Platform.OS === "ios" ? 28 : 10,
    paddingTop: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 10,
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  tabItemFocused: {},
  tabEmoji: {
    fontSize: 22,
    lineHeight: 26,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#9ca3af",
    marginTop: 1,
  },
});
