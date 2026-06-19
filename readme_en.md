# CLI History Sidebar Chat Extension (Screaming Architecture)

This project implements a VS Code sidebar chat extension designed using a **Screaming Architecture**. The directory structure clearly communicates the intent and domain of each module, remaining highly decoupled, clean, and scalable.

---

## 🏗️ Folder Structure and Architecture

The project is strictly modularized into three main directories, separating the visual interface from the server/extension host logic:

```text
cli-history-for-ide/
├── .vscode/                 # Launch and debugging configurations for VS Code
├── media/                   # Static assets of the extension (official icon)
├── shared/                  # Common modules, contracts, and type definitions
│   └── types.ts             # Communication protocol (Messages and Chat interfaces)
├── server/                  # SERVER LOGIC (VS Code Extension in Node.js/TypeScript)
│   ├── dist/                # Bundled output (esbuild bundle)
│   ├── src/                 # Backend source code
│   │   ├── chat/            # Chat Domain (Services and Webview providers)
│   │   │   ├── ChatService.ts          # Business core, history, and streaming simulation
│   │   │   └── ChatWebviewProvider.ts  # VS Code adapter to serve the UI (HMR / Prod)
│   │   └── extension.ts     # Extension activation entrypoint
│   ├── build.js             # Fast esbuild bundling script
│   └── tsconfig.json        # TypeScript configuration for server/extension
└── ui/                      # VISUAL INTERFACE (Frontend in React + Vite + TypeScript)
    ├── dist/                # Static compiled UI for production
    ├── src/                 # Frontend source code
    │   ├── chat/            # Isolated Chat UI module
    │   │   ├── components/  # Encapsulated chat components
    │   │   │   ├── ChatContainer.tsx     # Main container with Header and Layout
    │   │   │   ├── ChatInput.tsx         # Auto-growing smart textarea input
    │   │   │   ├── MessageList.tsx       # List with integrated auto-scroll
    │   │   │   └── MessageItem.tsx       # Native renderer with a custom Markdown micro-parser
    │   │   └── hooks/       # Reusable react logic
    │   │       ├── vscode.ts             # Safe singleton for VS Code API & local web simulation
    │   │       └── useVscodeMessage.ts   # Central message and streaming synchronizer
    │   ├── App.tsx          # Root Component
    │   ├── main.tsx         # React bootstrapper
    │   └── vscode.d.ts      # Typings for global VS Code Webview API
    ├── index.html           # HTML template
    ├── tsconfig.json        # TypeScript configuration for UI
    └── vite.config.ts       # Configuration for dev server and Vite build
```

### Key Principles:
* **Separation of Concerns:** The server (`server`) knows nothing about the DOM, React, or CSS. The UI (`ui`) has no direct dependencies on VS Code and communicates exclusively via the protocol typed in `shared/types.ts`.
* **Screaming Architecture:** Internal organization of `server` and `ui` separates modules by domain (e.g., `chat/` folder), making it immediately clear what the application does.
* **Native Theme Integration:** The UI uses VS Code's native CSS variables (e.g., `var(--vscode-editor-background)`), adapting seamlessly to light, dark, and high-contrast themes.

---

## ⚡ Development with HMR (Hot Module Replacement)

The extension supports **full React HMR within the VS Code sidebar webview**. Any change made to the interface files (`ui/`) is reflected in real-time without reloading the panel or restarting the debugger.

### 🎮 How to Start the Development Environment (Step-by-Step)

1. **Install all dependencies:**
   Run this in the root of the project to install dependencies for both the server and the UI automatically:
   ```bash
   npm run install-all
   ```

2. **Start the development servers (Backend Watcher + Vite HMR):**
   ```bash
   npm run dev
   ```
   * This starts Vite's dev server on port `5173` (binding specifically to IPv4 `127.0.0.1` to prevent Windows IPv6 resolution issues).
   * It also runs `esbuild` in watch mode (`--watch`), rebuilding the extension host backend in milliseconds on every change.

3. **Launch the Extension in VS Code:**
   * Open this project (`D:\cli-history-for-ide`) in VS Code.
   * Go to the **Run & Debug** tab (Ctrl+Shift+D).
   * Select the **`Launch Extension (Dev Mode)`** configuration and press **`F5`** (or click the Play button).
   * A new VS Code window will open ("Extension Development Host").
   * Click the **CLI History Chat** icon in the sidebar activity bar to open the chat panel with full HMR support.

---

## 🚀 Compiling and Running in Production Mode

To test the final packaged behavior just as if you were going to publish the extension:

1. **Build the project:**
   ```bash
   npm run build
   ```
   * This generates the final backend bundle at `server/dist/extension.js` and the optimized, minified UI build inside `ui/dist/`.

2. **Launch in VS Code:**
   * Open VS Code's **Run & Debug** panel.
   * Select the **`Launch Extension (Prod Mode)`** configuration and press **F5**.
   * The extension host will read directly from the compiled static assets in `ui/dist/` using `asWebviewUri`.

---

## 🌐 Autonomous Web Browser Testing

To simplify interface design, rapid prototyping, and component testing without launching VS Code:

1. Run `npm run dev` in the root folder.
2. Open your browser at [http://127.0.0.1:5173](http://127.0.0.1:5173).
3. Thanks to the fallback abstraction layer in `ui/src/chat/hooks/vscode.ts`, the chat works autonomously in standard browsers, realistically simulating the streaming text responses of the Node.js backend.
