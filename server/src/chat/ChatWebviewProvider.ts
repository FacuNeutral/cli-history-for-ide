import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import * as http from 'http';
import { ChatService } from './ChatService';
import { WebviewMessage, ExtensionMessage } from '../../../shared/types';

export class ChatWebviewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'cli-history-chat-view';

  private _view?: vscode.WebviewView;
  private _chatService: ChatService;

  constructor(
    private readonly _extensionUri: vscode.Uri,
    chatService: ChatService
  ) {
    this._chatService = chatService;
  }

  public async resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ): Promise<void> {
    this._view = webviewView;

    const extensionPath = this._extensionUri.fsPath;
    const driveLetter = extensionPath.charAt(0);
    const alternativeDriveLetter = driveLetter === driveLetter.toLowerCase() ? driveLetter.toUpperCase() : driveLetter.toLowerCase();
    const alternativeExtensionPath = alternativeDriveLetter + extensionPath.slice(1);

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [
        this._extensionUri,
        vscode.Uri.file(extensionPath),
        vscode.Uri.file(alternativeExtensionPath),
        vscode.Uri.file(path.join(extensionPath, 'ui', 'dist')),
        vscode.Uri.file(path.join(alternativeExtensionPath, 'ui', 'dist'))
      ]
    };

    webviewView.webview.html = await this._getHtmlForWebview(webviewView.webview);

    this._setWebviewMessageListener(webviewView.webview);
  }

  public resetChat(): void {
    const freshMessages = this._chatService.reset();
    this.postMessage({
      type: 'initHistory',
      payload: { messages: freshMessages }
    });
  }

  private postMessage(message: ExtensionMessage): void {
    if (this._view) {
      this._view.webview.postMessage(message);
    }
  }

  private _setWebviewMessageListener(webview: vscode.Webview): void {
    webview.onDidReceiveMessage(
      async (message: WebviewMessage) => {
        switch (message.type) {
          case 'ready':
            // Send existing history when UI is loaded
            this.postMessage({
              type: 'initHistory',
              payload: { messages: this._chatService.getMessages() }
            });
            break;

          case 'sendMessage':
            const { text } = message.payload;
            if (!text.trim()) {
              return;
            }

            // 1. Add and send user message
            const userMsg = this._chatService.addMessage('user', text);
            this.postMessage({
              type: 'receiveMessage',
              payload: { message: userMsg }
            });

            // 2. Generate and stream assistant response
            try {
              await this._chatService.generateStreamingResponse(
                text,
                (id) => {
                  this.postMessage({ type: 'startStreaming', payload: { id } });
                },
                (id, chunk) => {
                  this.postMessage({ type: 'streamChunk', payload: { id, chunk } });
                },
                (id, finalMessage) => {
                  this.postMessage({ type: 'endStreaming', payload: { id } });
                  // Optionally sync full message again to prevent any client-side drift
                  this.postMessage({
                    type: 'receiveMessage',
                    payload: { message: finalMessage }
                  });
                }
              );
            } catch (err: any) {
              this.postMessage({
                type: 'error',
                payload: { message: err?.message || 'Error desconocido' }
              });
            }
            break;

          case 'resetChat':
            this.resetChat();
            break;
        }
      },
      undefined,
      []
    );
  }

  /**
   * Fast check (250ms timeout) to see if Vite dev server is running.
   */
  private _checkViteRunning(): Promise<boolean> {
    return new Promise((resolve) => {
      const req = http.get('http://127.0.0.1:5173/@vite/client', { timeout: 250 }, (res) => {
        resolve(res.statusCode === 200);
      });
      req.on('error', () => resolve(false));
      req.on('timeout', () => {
        req.destroy();
        resolve(false);
      });
    });
  }

  private async _getHtmlForWebview(webview: vscode.Webview): Promise<string> {
    // Determine if we are in development mode with HMR or production mode
    const isDevEnv = process.env.NODE_ENV === 'development';
    
    // Self-healing: even if NODE_ENV is development, if Vite dev server isn't running,
    // we fall back gracefully to production mode so the panel is never blank!
    const viteRunning = isDevEnv ? await this._checkViteRunning() : false;

    if (isDevEnv && viteRunning) {
      const devServerUrl = 'http://127.0.0.1:5173';
      const cspSource = webview.cspSource;

      // In development, load from Vite's local dev server with full HMR support
      return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="
    default-src 'none';
    img-src ${cspSource} https: http: data:;
    script-src 'unsafe-eval' 'unsafe-inline' ${devServerUrl} http://localhost:5173 ${cspSource};
    style-src 'unsafe-inline' ${devServerUrl} http://localhost:5173 ${cspSource};
    connect-src ${devServerUrl} http://localhost:5173 ws://127.0.0.1:5173 ws://localhost:5173;
  ">
  <title>CLI History Chat - Dev Mode</title>
</head>
<body style="padding: 0; margin: 0; background-color: var(--vscode-editor-background); color: var(--vscode-editor-foreground); overflow: hidden;">
  <div id="root"></div>
  <script type="module" src="${devServerUrl}/@vite/client"></script>
  <script type="module" src="${devServerUrl}/src/main.tsx"></script>
</body>
</html>`;
    }

    // In production (or fallback), load built assets from 'ui/dist'
    const uiDistPath = path.join(this._extensionUri.fsPath, 'ui', 'dist');
    const indexPath = path.join(uiDistPath, 'index.html');

    if (!fs.existsSync(indexPath)) {
      return `<!DOCTYPE html>
<html lang="en">
<head>
  <title>Error</title>
</head>
<body>
  <h3>Error: UI dist index.html not found.</h3>
  <p>To view the chat panel, please compile the UI by running:</p>
  <pre>npm run build</pre>
  <p>Path checked: ${indexPath}</p>
</body>
</html>`;
    }

    let html = fs.readFileSync(indexPath, 'utf-8');
    const cspSource = webview.cspSource;

    // Inject a robust production Content Security Policy (CSP)
    const productionCsp = `<meta http-equiv="Content-Security-Policy" content="
      default-src 'none';
      img-src ${cspSource} https: http: data:;
      script-src ${cspSource} 'unsafe-inline';
      style-src ${cspSource} 'unsafe-inline';
      connect-src ${cspSource};
    ">`;

    // Insert the CSP right at the start of <head>
    html = html.replace('<head>', `<head>\n    ${productionCsp}`);

    // Replace relative paths like "/assets/index-xxxx.js" with webview URIs
    html = html.replace(/(src|href)="\/assets\/(.*?)"/g, (match, prop, assetName) => {
      const assetUri = vscode.Uri.file(path.join(uiDistPath, 'assets', assetName));
      const webviewUri = webview.asWebviewUri(assetUri);
      return `${prop}="${webviewUri}"`;
    });

    // Also adjust manifest/logo path if any
    html = html.replace(/(src|href)="\/vite.svg"/g, (match, prop) => {
      const assetUri = vscode.Uri.file(path.join(uiDistPath, 'vite.svg'));
      const webviewUri = webview.asWebviewUri(assetUri);
      return `${prop}="${webviewUri}"`;
    });

    return html;
  }
}
