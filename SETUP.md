# MiPlan - Guía de instalación

## 1. Instalar Node.js
Descarga e instala Node.js LTS desde: https://nodejs.org
(Recomendado: v20 LTS o superior)

## 2. Instalar dependencias
```bash
cd miplan
npm install
```

## 3. Iniciar la app
```bash
npm start
```
Luego escanea el QR con la app **Expo Go** (iOS/Android) o presiona:
- `a` → Android emulator
- `i` → iOS simulator  
- `w` → Navegador web

## 4. Configurar API Key de Anthropic
1. Abre la app
2. Ve a la pestaña **Coach** (🤖)
3. Toca el botón **🔑 API Key**
4. Ingresa tu key de [console.anthropic.com](https://console.anthropic.com)
5. La key se guarda localmente en el dispositivo

## Estructura del proyecto
```
miplan/
├── app/
│   ├── _layout.tsx     ← Tabs de navegación
│   ├── index.tsx       ← Agenda diaria + organizar con IA
│   ├── semanal.tsx     ← Vista 7 días + generar semana
│   ├── metas.tsx       ← CRUD metas + rachas diarias
│   ├── enfoque.tsx     ← Temporizador Pomodoro
│   └── coach.tsx       ← Chat con Claude API
├── components/
│   ├── TareaCard.tsx   ← Card de tarea con checkbox
│   ├── MetaCard.tsx    ← Card de meta con progreso
│   └── ChatBurbuja.tsx ← Burbuja de mensaje del chat
├── lib/
│   └── claude.ts       ← Integración Anthropic SDK
└── store/
    └── useStore.ts     ← Estado global con Zustand + persistencia
```

## Funcionalidades IA (requieren API Key)
- **Organizar con IA**: Reordena las tareas del día por prioridad
- **Generar semana**: Claude crea un plan de 7 días según tus metas
- **Sugerencia post-pomodoro**: Claude sugiere la siguiente tarea al terminar un ciclo
- **Chat Coach**: Chat en tiempo real con streaming usando Claude Sonnet
