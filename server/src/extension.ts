import * as vscode from 'vscode';
import { ChatService } from './chat/ChatService';
import { ChatWebviewProvider } from './chat/ChatWebviewProvider';

export function activate(context: vscode.ExtensionContext) {
  console.log('CLI History Sidebar Chat Extension activated!');

  // Initialize central domain services (Screaming Architecture core)
  const chatService = new ChatService();

  // Create and register the WebviewViewProvider for the sidebar chat panel
  const chatWebviewProvider = new ChatWebviewProvider(context.extensionUri, chatService);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      ChatWebviewProvider.viewType,
      chatWebviewProvider,
      {
        webviewOptions: {
          retainContextWhenHidden: true // Keep Chat state alive when panel is hidden
        }
      }
    )
  );

  // Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand('cli-history-sidebar-chat.resetChat', () => {
      chatWebviewProvider.resetChat();
      vscode.window.showInformationMessage('Chat de CLI History reiniciado.');
    })
  );
}

export function deactivate() {
  console.log('CLI History Sidebar Chat Extension deactivated.');
}
