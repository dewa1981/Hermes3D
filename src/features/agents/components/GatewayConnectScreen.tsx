import { useMemo, useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
import type { GatewayStatus } from "@/lib/gateway/GatewayClient";
import { isLocalGatewayUrl } from "@/lib/gateway/local-gateway";
import { inspectUpstreamGatewayUrl } from "@/lib/gateway/upstreamUrlDiagnostics";
import type { StudioGatewayAdapterType, StudioGatewaySettings } from "@/lib/studio/settings";
import {
  OFFICE_RENDER_MODE_OPTIONS,
  type OfficeRenderMode,
} from "@/features/office/renderMode";
import { RunningAvatarLoader } from "@/features/agents/components/RunningAvatarLoader";

type GatewayConnectScreenProps = {
  gatewayUrl: string;
  token: string;
  selectedAdapterType: StudioGatewayAdapterType;
  activeAdapterType: StudioGatewayAdapterType;
  localGatewayDefaults: StudioGatewaySettings | null;
  status: GatewayStatus;
  error: string | null;
  onGatewayUrlChange: (value: string) => void;
  onTokenChange: (value: string) => void;
  onAdapterTypeChange: (value: StudioGatewayAdapterType) => void;
  onUseLocalDefaults: () => void;
  onConnect: () => void;
  /** When provided, shows the 3D/2D office renderer choice before connecting. */
  renderMode?: OfficeRenderMode;
  onRenderModeChange?: (mode: OfficeRenderMode) => void;
};

const resolveLocalGatewayPort = (gatewayUrl: string): number => {
  try {
    const parsed = new URL(gatewayUrl);
    const port = Number(parsed.port);
    if (Number.isFinite(port) && port > 0) return port;
  } catch {}
  return 18789;
};

export const GatewayConnectScreen = ({
  gatewayUrl,
  token,
  selectedAdapterType,
  activeAdapterType,
  localGatewayDefaults,
  status,
  error,
  onGatewayUrlChange,
  onTokenChange,
  onAdapterTypeChange,
  onUseLocalDefaults,
  onConnect,
  renderMode,
  onRenderModeChange,
}: GatewayConnectScreenProps) => {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [showToken, setShowToken] = useState(false);
  const tokenOptional =
    selectedAdapterType === "hermes" ||
    selectedAdapterType === "demo" ||
    selectedAdapterType === "local" ||
    selectedAdapterType === "hermes3d" ||
    selectedAdapterType === "custom";
  const isLocal = useMemo(() => isLocalGatewayUrl(gatewayUrl), [gatewayUrl]);
  const urlFindings = useMemo(
    () => inspectUpstreamGatewayUrl(gatewayUrl, selectedAdapterType),
    [gatewayUrl, selectedAdapterType]
  );
  const localPort = useMemo(() => resolveLocalGatewayPort(gatewayUrl), [gatewayUrl]);
  const localGatewayCommand = useMemo(
    () => `HERMES_ADAPTER_PORT=${localPort} npm run hermes-adapter`,
    [localPort]
  );
  const localGatewayCommandPnpm = useMemo(
    () => `HERMES_ADAPTER_PORT=${localPort} pnpm hermes-adapter`,
    [localPort]
  );
  const localDemoCommand = useMemo(
    () => `npm run demo-gateway`,
    []
  );
  const useDemoPreset = () => {
    onAdapterTypeChange("demo");
  };
  const useHermesPreset = () => {
    onAdapterTypeChange("hermes");
  };
  const useHermesAgentPreset = () => {
    onAdapterTypeChange("hermes-agent");
  };
  const useCustomPreset = () => {
    onAdapterTypeChange("custom");
  };
  const useLocalPreset = () => {
    onAdapterTypeChange("local");
  };
  const useHermes3dPreset = () => {
    onAdapterTypeChange("hermes3d");
  };
  const statusCopy = useMemo(() => {
    if (status === "connecting" && isLocal) {
      return `Local gateway detected on port ${localPort}. Connecting…`;
    }
    if (status === "connecting") {
      return "Menyambung ke gateway jarak jauh…";
    }
    if (isLocal) {
      return "Gateway lokal tidak ditemukan.";
    }
    return "Belum tersambung ke gateway.";
  }, [isLocal, localPort, status]);
  const selectedAdapterHint = useMemo(() => {
    switch (selectedAdapterType) {
      case "hermes":
        return "Hermes is the agent runtime path with its own provider/account flow behind the gateway.";
      case "hermes-agent":
        return "Hermes Agent connects straight to a hermes-agent backend's JSON-RPC gateway — no adapter process. Point it at the server root (Studio appends /api/ws) and use the session token, not a dashboard login.";
      case "demo":
        return "Demo menampilkan tujuh agen lokal saat luring. Sambungkan gateway demo untuk menerima balasan simulasi.";
      case "local":
        return "Local runtime expects a direct HTTP runtime/orchestrator boundary, not a provider catalog.";
      case "hermes3d":
        return "Hermes3D runtime preserves Hermes3D transcript conventions over the direct runtime seam.";
      case "custom":
      default:
        return "Custom is the generic direct runtime seam. Use it for compatible orchestrators, not for provider-specific auth flows.";
    }
  }, [selectedAdapterType]);
  const connectDisabled = status === "connecting";
  const connectLabel = connectDisabled ? "Menyambungkan…" : "Sambungkan";
  const statusDotClass =
    status === "connected"
      ? "ui-dot-status-connected"
      : status === "connecting"
        ? "ui-dot-status-connecting"
        : "ui-dot-status-disconnected";

  const copyLocalCommand = async () => {
    try {
      await navigator.clipboard.writeText(localGatewayCommand);
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 1200);
    } catch {
      setCopyStatus("failed");
      window.setTimeout(() => setCopyStatus("idle"), 1800);
    }
  };

  const commandField = (
    <div className="space-y-1.5">
      <div className="ui-command-surface flex items-center gap-2 rounded-md px-3 py-2">
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-[var(--command-fg)]">
          {localGatewayCommand}
        </code>
        <button
          type="button"
          className="ui-btn-icon ui-command-copy h-7 w-7 shrink-0"
          onClick={copyLocalCommand}
          aria-label="Salin perintah gateway lokal"
          title="Salin perintah"
        >
          {copyStatus === "copied" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
      {copyStatus === "copied" ? (
        <p className="text-xs text-muted-foreground">Tersalin</p>
      ) : copyStatus === "failed" ? (
        <p className="ui-text-danger text-xs">Perintah gagal disalin.</p>
      ) : (
        <p className="text-xs leading-snug text-muted-foreground">
          Jika menjalankan dari repositori, gunakan <span className="font-mono text-foreground">{localGatewayCommandPnpm}</span>.
        </p>
      )}
    </div>
  );

  const remoteForm = (
    <div className="mt-2.5 flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-[11px] font-medium text-foreground/90">
        URL tujuan
        <input
          className="ui-input h-10 rounded-md px-4 font-sans text-sm text-foreground outline-none"
          type="text"
          value={gatewayUrl}
          onChange={(event) => onGatewayUrlChange(event.target.value)}
          placeholder="wss://your-gateway.example.com"
          spellCheck={false}
        />
      </label>

      {urlFindings.length > 0 ? (
        <ul className="flex flex-col gap-2" aria-label="Gateway URL warnings">
          {urlFindings.map((finding) => (
            <li
              key={finding.code}
              data-testid={`gateway-url-finding-${finding.code}`}
              className={`rounded-md px-3 py-2 text-xs leading-snug ${
                finding.severity === "error" ? "ui-alert-danger" : "ui-alert-caution"
              }`}
            >
              <p className="font-medium">{finding.message}</p>
              <p className="mt-1 opacity-80">{finding.fix}</p>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="space-y-0.5 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">Menggunakan Tailscale?</p>
        <p>
          URL: <span className="font-mono">wss://&lt;your-tailnet-host&gt;</span>
        </p>
      </div>

      <label className="flex flex-col gap-1 text-[11px] font-medium text-foreground/90">
        {tokenOptional ? "Token tujuan (opsional)" : "Token tujuan"}
        <div className="relative">
          <input
            className="ui-input h-10 w-full rounded-md px-4 pr-10 font-sans text-sm text-foreground outline-none"
            type={showToken ? "text" : "password"}
            value={token}
            onChange={(event) => onTokenChange(event.target.value)}
            placeholder={tokenOptional ? "optional token" : "gateway token"}
            spellCheck={false}
          />
          <button
            type="button"
            className="ui-btn-icon absolute inset-y-0 right-1 my-auto h-8 w-8 border-transparent bg-transparent text-muted-foreground hover:bg-transparent hover:text-foreground"
            aria-label={showToken ? "Sembunyikan token" : "Tampilkan token"}
            onClick={() => setShowToken((prev) => !prev)}
          >
            {showToken ? (
              <EyeOff className="h-4 w-4 transition-transform duration-150" />
            ) : (
              <Eye className="h-4 w-4 transition-transform duration-150" />
            )}
          </button>
        </div>
      </label>

      <button
        type="button"
        className="ui-btn-primary mt-1 h-11 w-full px-4 text-xs font-semibold tracking-[0.05em] disabled:cursor-not-allowed disabled:opacity-60"
        onClick={onConnect}
        disabled={connectDisabled || !gatewayUrl.trim()}
      >
        {connectLabel}
      </button>

      {status === "connecting" ? (
        <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <RunningAvatarLoader size={16} trackWidth={32} inline />
          Menyambungkan…
        </div>
      ) : null}
      {error ? <p className="ui-text-danger text-xs leading-snug">{error}</p> : null}
    </div>
  );

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-[820px] flex-1 flex-col gap-5">
      <div className="ui-card px-4 py-2">
        <div className="flex items-center gap-2">
          {status === "connecting" ? (
            <RunningAvatarLoader size={18} trackWidth={36} inline />
          ) : (
            <span
              className={`h-2.5 w-2.5 ${statusDotClass}`}
            />
          )}
          <p className="text-sm font-semibold text-foreground">{statusCopy}</p>
        </div>
      </div>

      {renderMode && onRenderModeChange ? (
        <div className="ui-card px-4 py-4 sm:px-6">
          <p className="font-mono text-[10px] font-medium tracking-[0.06em] text-muted-foreground">
            Tampilan kantor
          </p>
          <p className="mt-2 text-sm text-foreground/90">
            Pilih tampilan sebelum menyambungkan gateway.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {OFFICE_RENDER_MODE_OPTIONS.map((option) => {
              const selected = renderMode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  data-testid={`connect-render-mode-${option.id}`}
                  className={`rounded-md border px-3 py-2.5 text-left transition-colors ${
                    selected
                      ? "border-amber-500/70 bg-amber-500/10"
                      : "border-border bg-muted/30 hover:border-amber-500/35"
                  }`}
                  onClick={() => onRenderModeChange(option.id)}
                >
                  <span className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    {option.label}
                    {selected ? <Check className="h-3.5 w-3.5 text-amber-400" /> : null}
                  </span>
                  <span className="mt-1 block text-xs leading-snug text-muted-foreground">
                    {option.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="ui-card px-4 py-5 sm:px-6">
        <div>
          <p className="font-mono text-[10px] font-medium tracking-[0.06em] text-muted-foreground">
            Gateway jarak jauh (disarankan)
          </p>
          <p className="mt-2 text-sm text-foreground/90">
            Pilih backend lalu sambungkan ke URL gateway.
          </p>
          <p className="mt-2 font-mono text-[11px] text-muted-foreground">
            Selected backend: {selectedAdapterType} | Active backend: {activeAdapterType}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Setiap backend menyimpan URL dan tokennya sendiri.
          </p>
          <p className="mt-2 text-xs leading-snug text-muted-foreground">
            {selectedAdapterHint}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="ui-btn-secondary px-3 py-1.5 text-[11px] font-semibold tracking-[0.05em]"
              onClick={useDemoPreset}
            >
              Backend demo
            </button>
            <button
              type="button"
              className="ui-btn-secondary px-3 py-1.5 text-[11px] font-semibold tracking-[0.05em]"
              onClick={useHermesPreset}
            >
              Backend Hermes
            </button>
            <button
              type="button"
              className="ui-btn-secondary px-3 py-1.5 text-[11px] font-semibold tracking-[0.05em]"
              onClick={useHermesAgentPreset}
            >
              Hermes Agent (langsung)
            </button>
            <button
              type="button"
              className="ui-btn-secondary px-3 py-1.5 text-[11px] font-semibold tracking-[0.05em]"
              onClick={useLocalPreset}
            >
              Runtime lokal
            </button>
            <button
              type="button"
              className="ui-btn-secondary px-3 py-1.5 text-[11px] font-semibold tracking-[0.05em]"
              onClick={useHermes3dPreset}
            >
              Runtime Hermes3D
            </button>
            <button
              type="button"
              className="ui-btn-secondary px-3 py-1.5 text-[11px] font-semibold tracking-[0.05em]"
              onClick={useCustomPreset}
            >
              Backend khusus
            </button>
          </div>
        </div>
        {remoteForm}
      </div>

      <div className="ui-card px-4 py-4 sm:px-6 sm:py-5">
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] font-semibold tracking-[0.06em] text-muted-foreground">
            Jalankan lokal (opsional)
          </p>
          <p className="text-sm text-foreground/90">
            Jalankan gateway lokal di mesin ini, lalu sambungkan.
          </p>
        </div>
        <div className="mt-3 space-y-3">
          {commandField}
          <div className="rounded-md border border-border bg-muted/30 px-3 py-3">
            <p className="text-xs font-medium text-foreground">Hanya ingin melihat kantor?</p>
            <p className="mt-1 text-xs leading-snug text-muted-foreground">
              Jalankan <span className="font-mono text-foreground">{localDemoCommand}</span> to start a built-in mock gateway with demo agents.
              Then choose <span className="font-mono text-foreground">Backend demo</span> lalu sambungkan.
            </p>
          </div>
          <div className="rounded-md border border-border bg-muted/30 px-3 py-3">
            <p className="text-xs font-medium text-foreground">Menggunakan Hermes lokal?</p>
            <p className="mt-1 text-xs leading-snug text-muted-foreground">
              Jalankan <span className="font-mono text-foreground">npm run hermes-adapter</span>, then choose
              <span className="font-mono text-foreground"> Backend Hermes</span>. The default local URL is
              <span className="font-mono text-foreground"> ws://localhost:18789</span>.
            </p>
          </div>
          <div className="rounded-md border border-border bg-muted/30 px-3 py-3">
            <p className="text-xs font-medium text-foreground">Menggunakan runtime lokal atau khusus?</p>
            <p className="mt-1 text-xs leading-snug text-muted-foreground">
              Pilih <span className="font-mono text-foreground">Runtime lokal</span>,
              <span className="font-mono text-foreground"> Runtime Hermes3D</span>, or
              <span className="font-mono text-foreground"> Backend khusus</span> and point the URL at
              your orchestrator or runtime boundary. These profiles already preserve separate saved URLs
              and tokens, but transport-specific chat handoff still needs a follow-up slice.
            </p>
          </div>
          <div className="rounded-md border border-border bg-muted/30 px-3 py-3">
            <p className="text-xs font-medium text-foreground">Opening Hermes3D from another machine?</p>
            <p className="mt-1 text-xs leading-snug text-muted-foreground">
              Start Studio with <span className="font-mono text-foreground">HOST=0.0.0.0</span> (or a
              specific LAN/Tailscale host) and set
              <span className="font-mono text-foreground"> STUDIO_ACCESS_TOKEN</span> before exposing it
              beyond localhost. Gateway settings are stored on the Studio host, but device approval
              remains per browser/device.
            </p>
          </div>
          {localGatewayDefaults ? (
            <div className="ui-input rounded-md px-3 py-3">
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  Use token from <span className="font-mono">~/.hermes/hermes.json</span>.
                </p>
                <p className="font-mono text-[11px] text-foreground">
                  {localGatewayDefaults.url}
                </p>
                <button
                  type="button"
                  className="ui-btn-secondary h-9 w-full px-3 text-xs font-semibold tracking-[0.05em]"
                  onClick={onUseLocalDefaults}
                >
                  Gunakan pengaturan lokal
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
