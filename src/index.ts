import { homedir } from "node:os";
import {
  CustomEditor,
  type ExtensionAPI,
  type KeybindingsManager,
} from "@earendil-works/pi-coding-agent";
import {
  type EditorTheme,
  type TUI,
  truncateToWidth,
  visibleWidth,
} from "@earendil-works/pi-tui";

function formatTokens(tokens: number): string {
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}m`;
  if (tokens >= 1_000) return `${Math.round(tokens / 1_000)}k`;
  return String(tokens);
}

export default function (pi: ExtensionAPI) {
  pi.on("session_start", (_event, ctx) => {
    if (ctx.mode !== "tui") return;

    ctx.ui.setHeader((_tui, theme) => {
      const logo = [
        "███████████",
        "  ██   ██  ",
        "  ██   ██  ",
        "  ██   ██  ",
        "  ██   ██  ",
      ];

      return {
        render(width: number): string[] {
          return [
            "",
            ...logo.map((line) => {
              const padding = " ".repeat(Math.max(0, Math.floor((width - visibleWidth(line)) / 2)));
              return padding + theme.fg("accent", line);
            }),
            "",
          ];
        },
        invalidate() {},
      };
    });

    class MinimalEditor extends CustomEditor {
      constructor(tui: TUI, theme: EditorTheme, keybindings: KeybindingsManager) {
        super(tui, theme, keybindings, { paddingX: 0 });
      }

      render(width: number): string[] {
        const indicatorColor = (text: string) => ctx.ui.theme.fg("userMessageText", text);
        this.borderColor = () => "";
        const lines = super.render(Math.max(1, width - 2)).filter((line) => line !== "");
        this.borderColor = indicatorColor;

        const rail = indicatorColor("┃");
        return [
          "",
          `${rail} `,
          ...lines.map((line) => `${rail} ${line}`),
          `${rail} `,
        ];
      }
    }

    ctx.ui.setEditorComponent((tui, theme, keybindings) =>
      new MinimalEditor(tui, theme, keybindings),
    );

    ctx.ui.setFooter((tui, theme, footerData) => {
      const unsubscribe = footerData.onBranchChange(() => tui.requestRender());

      return {
        dispose: unsubscribe,
        invalidate() {},
        render(width: number): string[] {
          let path = ctx.cwd;
          const home = homedir();
          if (path === home) path = "~";
          else if (path.startsWith(`${home}/`)) path = `~${path.slice(home.length)}`;

          const branch = footerData.getGitBranch();
          if (branch) path += ` • ${branch}`;

          const sessionName = ctx.sessionManager.getSessionName();
          if (sessionName) path += ` • ${sessionName}`;

          const usage = ctx.getContextUsage();
          const contextWindow = usage?.contextWindow ?? ctx.model?.contextWindow ?? 0;
          const contextPercent = usage?.percent == null ? "?" : `${usage.percent.toFixed(1)}%`;
          const context = `${contextPercent}/${formatTokens(contextWindow)}`;

          const model = ctx.model?.id ?? "no-model";
          const modelInfo = ctx.model?.reasoning
            ? `${model} • ${ctx.thinkingLevel ?? "off"}`
            : model;

          const stats = `${modelInfo} • ${context}`;
          const statsWidth = visibleWidth(stats);
          const pathWidth = Math.max(0, width - statsWidth - 1);
          const visiblePath = truncateToWidth(path, pathWidth, "...");
          const padding = " ".repeat(Math.max(1, width - visibleWidth(visiblePath) - statsWidth));

          return [
            "",
            truncateToWidth(
              theme.fg("dim", visiblePath) + padding + theme.fg("dim", stats),
              width,
              "",
            ),
          ];
        },
      };
    });
  });
}
