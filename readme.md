# CLI History Sidebar Chat Extension (Screaming Architecture)

Este proyecto implementa una extensión para VS Code con una barra lateral de chat simple, diseñada utilizando una **Screaming Architecture** (arquitectura gritona). La estructura de carpetas grita la intención y el dominio de cada módulo de manera limpia, desacoplada y escalable.

---

## 🏗️ Organización de Carpetas y Arquitectura

El proyecto está estrictamente modularizado en tres directorios principales que separan la interfaz visual de la lógica del servidor/extensión:

```text
cli-history-for-ide/
├── .vscode/                 # Configuraciones de lanzamiento y depuración en VS Code
├── media/                   # Activos estáticos de la extensión (icono oficial)
├── shared/                  # Módulos comunes, contratos y definiciones de tipos
│   └── types.ts             # Protocolo de comunicación (Mensajes e interfaces de chat)
├── server/                  # LÓGICA DEL SERVIDOR (Extensión VS Code en Node.js/TypeScript)
│   ├── dist/                # Salida empaquetada (esbuild bundle)
│   ├── src/                 # Código fuente del backend
│   │   ├── chat/            # Dominio Chat (Servicios y proveedores de Webview)
│   │   │   ├── ChatService.ts          # Core del negocio, historial y simulación de streaming
│   │   │   └── ChatWebviewProvider.ts  # Adaptador de VS Code para servir la UI (HMR / Prod)
│   │   └── extension.ts     # Entrypoint de activación de la extensión
│   ├── build.js             # Script rápido de bundling de esbuild
│   └── tsconfig.json        # Configuración TypeScript del servidor/extensión
└── ui/                      # INTERFAZ VISUAL (Frontend en React + Vite + TypeScript)
    ├── dist/                # UI estática compilada para producción
    ├── src/                 # Código fuente del frontend
    │   ├── chat/            # Módulo de UI de Chat aislado
    │   │   ├── components/  # Componentes encapsulados de chat
    │   │   │   ├── ChatContainer.tsx     # Contenedor principal con Header y Layout
    │   │   │   ├── ChatInput.tsx         # Textarea inteligente adaptativo
    │   │   │   ├── MessageList.tsx       # Lista con auto-scroll integrado
    │   │   │   └── MessageItem.tsx       # Renderizador nativo con micro-parser de Markdown
    │   │   └── hooks/       # Lógica reactiva reutilizable
    │   │       ├── vscode.ts             # Singleton seguro para la API de VS Code y simulación local
    │   │       └── useVscodeMessage.ts   # Sincronizador central de mensajes y streaming
    │   ├── App.tsx          # Root Component
    │   ├── main.tsx         # Bootstrapper de React
    │   └── vscode.d.ts      # Tipado del API global de VS Code Webview
    ├── index.html           # Plantilla HTML
    ├── tsconfig.json        # Configuración TypeScript de la UI
    └── vite.config.ts       # Configuración del servidor de desarrollo y build de Vite
```

### Principios Clave:
* **Separación de Responsabilidades:** El servidor (`server`) no sabe nada sobre DOM, React o CSS. La UI (`ui`) no tiene dependencias directas de VS Code y se comunica exclusivamente mediante el protocolo tipado en `shared/types.ts`.
* **Screaming Architecture:** La organización interna de `server` y `ui` separa claramente los módulos por dominio (ej: carpeta `chat/`), haciendo evidente de qué trata la aplicación.
* **Integración Nativa de Temas:** La UI utiliza las variables CSS de VS Code (ej: `var(--vscode-editor-background)`), adaptándose de forma nativa e impecable a cualquier tema claro, oscuro o de alto contraste del editor.

---

## ⚡ Desarrollo con HMR (Hot Module Replacement)

La extensión soporta **React HMR completo dentro del panel lateral de VS Code**. Cualquier cambio que hagas en los archivos de la interfaz (`ui/`) se verá reflejado en tiempo real sin tener que recargar el panel ni reiniciar el depurador.

### 🎮 Cómo Iniciar el Entorno de Desarrollo (Paso a Paso)

1. **Instalar todas las dependencias:**
   Ejecuta en la raíz del proyecto para instalar las dependencias del servidor y de la UI automáticamente:
   ```bash
   npm run install-all
   ```

2. **Iniciar los servidores de desarrollo (Backend Watcher + Vite HMR):**
   ```bash
   npm run dev
   ```
   * Esto levantará el servidor de desarrollo de Vite en el puerto `5173`.
   * Iniciará el compilador de `esbuild` en modo observador (`--watch`) para recompilar el código de la extensión en milisegundos tras cada cambio.

3. **Iniciar la Extensión en VS Code:**
   * Abre este proyecto (`D:\cli-history-for-ide`) en VS Code.
   * Ve a la pestaña de **Run & Debug** (Ctrl+Shift+D).
   * Selecciona la configuración **`Launch Extension (Dev Mode)`** y presiona **`F5`** (o dale al botón de Play).
   * Se abrirá una nueva ventana de VS Code ("Extension Development Host").
   * En la barra de actividades de la izquierda, haz clic en el icono de **CLI History Chat** para abrir la barra lateral y ver el chat con soporte HMR.

---

## 🚀 Compilación y Ejecución en Modo Producción

Para probar el comportamiento final empaquetado como si fueras a publicar la extensión:

1. **Compilar el proyecto:**
   ```bash
   npm run build
   ```
   * Esto creará el bundle final del backend en `server/dist/extension.js` y el build de la interfaz optimizado y minimizado en `ui/dist/`.

2. **Iniciar en VS Code:**
   * Abre el panel de **Run & Debug** de VS Code.
   * Selecciona la configuración **`Launch Extension (Prod Mode)`** y presiona **F5**.
   * El backend de la extensión leerá directamente los archivos compilados en `ui/dist/` usando `asWebviewUri`.

---

## 🌐 Pruebas Autónomas de la UI en Navegador

Para facilitar el diseño, desarrollo y pruebas rápidas de la interfaz sin necesidad de levantar VS Code:

1. Ejecuta `npm run dev` en la raíz.
2. Abre tu navegador en [http://localhost:5173](http://localhost:5173).
3. Gracias a la abstracción de simulación implementada en `ui/src/chat/hooks/vscode.ts`, el chat funcionará de forma independiente en tu navegador web, simulando de forma realista las respuestas por streaming del servidor de Node.js.
