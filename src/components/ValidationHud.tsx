import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Crosshair,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  Orbit,
  RotateCcw,
  Square,
  XCircle,
} from 'lucide-react';
import {useState} from 'react';
import {
  CAMERA_PRESETS,
  type CameraPreset,
  SITE_CONFIG,
} from '../config/siteConfig';

export type MeshAssessment =
  | 'pending'
  | 'confirmed_3d'
  | 'flat_texture'
  | 'no_coverage_or_error';

export interface CameraTelemetry {
  lat: number;
  lng: number;
  altitude: number;
  heading: number;
  tilt: number;
  range: number;
}

export interface DiagnosticState {
  webgl2Supported: boolean;
  apiStatusLabel: string;
  apiState: 'loading' | 'ready' | 'error';
  isSteady: boolean;
  hasSettledOnce: boolean;
  stalledWarning: boolean;
  errorMessage: string | null;
}

interface ValidationHudProps {
  diagnostics: DiagnosticState;
  camera: CameraTelemetry;
  isOrbiting: boolean;
  showLotPin: boolean;
  assessment: MeshAssessment;
  onAssessmentChange: (value: MeshAssessment) => void;
  onToggleOrbit: () => void;
  onRecenter: () => void;
  onSelectPreset: (preset: CameraPreset) => void;
  onToggleLotPin: () => void;
}

export function ValidationHud({
  diagnostics,
  camera,
  isOrbiting,
  showLotPin,
  assessment,
  onAssessmentChange,
  onToggleOrbit,
  onRecenter,
  onSelectPreset,
  onToggleLotPin,
}: ValidationHudProps) {
  const [collapsed, setCollapsed] = useState(false);

  const hasCriticalProblem =
    !diagnostics.webgl2Supported ||
    diagnostics.apiState === 'error' ||
    Boolean(diagnostics.errorMessage);

  return (
    <aside
      aria-label="Painel de validação do entorno 3D"
      className="pointer-events-auto fixed left-4 top-12 z-20 w-[min(410px,calc(100vw-2rem))] rounded-xl border border-white/12 bg-zinc-950/82 text-zinc-100 shadow-2xl backdrop-blur-md transition-opacity duration-200"
    >
      {/* Cabeçalho compacto */}
      <div className="flex items-start justify-between gap-3 px-4 py-3.5">
        <div className="min-w-0">
          <p className="text-xs font-medium text-amber-400">
            Prévia Privada de Validação · Modo HYBRID
          </p>
          <h1 className="mt-0.5 truncate text-base font-semibold tracking-tight text-white">
            {SITE_CONFIG.previewTitle} — {SITE_CONFIG.projectName}
          </h1>
          <p className="mt-0.5 truncate text-xs text-zinc-400">
            {SITE_CONFIG.addressLine}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expandir painel' : 'Recolher painel'}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </button>
      </div>

      {/* Barra rápida sempre visível */}
      <div className="flex flex-wrap items-center gap-2 border-t border-white/10 px-4 py-2.5">
        <button
          type="button"
          onClick={onToggleOrbit}
          disabled={hasCriticalProblem}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          {isOrbiting ? (
            <>
              <Square className="h-3.5 w-3.5 fill-current" />
              Parar órbita
            </>
          ) : (
            <>
              <Orbit className="h-3.5 w-3.5" />
              Orbitar 360°
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onRecenter}
          disabled={hasCriticalProblem}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/12 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Centralizar lote
        </button>

        <button
          type="button"
          onClick={onToggleLotPin}
          disabled={hasCriticalProblem}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/12 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          {showLotPin ? (
            <>
              <EyeOff className="h-3.5 w-3.5" />
              Ocultar pino
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" />
              Marcar lote
            </>
          )}
        </button>
      </div>

      {!collapsed && (
        <div className="space-y-3.5 border-t border-white/10 px-4 py-3.5 text-xs">
          {/* Diagnóstico técnico real */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-zinc-400">
              <span>Diagnóstico Google Maps 3D</span>
              <span className="font-mono-tabular text-[11px] text-zinc-500">
                {SITE_CONFIG.coordinates.lat.toFixed(6)}, {SITE_CONFIG.coordinates.lng.toFixed(6)}
              </span>
            </div>

            <div className="space-y-1.5 rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400">API maps3d / Map3DElement</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-zinc-100">
                  {diagnostics.apiState === 'ready' && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  )}
                  {diagnostics.apiState === 'loading' && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" />
                  )}
                  {diagnostics.apiState === 'error' && (
                    <XCircle className="h-3.5 w-3.5 text-rose-400" />
                  )}
                  {diagnostics.apiStatusLabel}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400">Aceleração WebGL2</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-zinc-100">
                  {diagnostics.webgl2Supported ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      Disponível
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5 text-rose-400" />
                      Indisponível
                    </>
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400">Fluxo de tiles 3D</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-zinc-100">
                  {diagnostics.isSteady ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      Malha estabilizada
                    </>
                  ) : (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" />
                      Carregando malha
                    </>
                  )}
                </span>
              </div>
            </div>

            {hasCriticalProblem && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-950/60 p-2.5 text-rose-200"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <div className="space-y-1">
                  <p className="font-semibold text-rose-100">
                    Falha ou indisponibilidade detectada
                  </p>
                  <p className="leading-relaxed text-rose-200/90">
                    {diagnostics.errorMessage ||
                      (!diagnostics.webgl2Supported
                        ? 'WebGL2 indisponível neste navegador/ambiente. O Google Maps 3D fotorrealista requer aceleração por GPU.'
                        : 'Não foi possível carregar a malha 3D.')}
                  </p>
                </div>
              </div>
            )}

            {!hasCriticalProblem && diagnostics.stalledWarning && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-950/50 p-2.5 text-amber-100"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <p className="leading-relaxed">
                  Os tiles 3D estão demorando para estabilizar. Se a área permanecer plana ou vazia, registre abaixo como ausência de cobertura 3D.
                </p>
              </div>
            )}
          </div>

          {/* Visadas rápidas para inspeção do lote */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-zinc-400">
              <span>Ângulos de verificação ao redor do lote</span>
              <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-zinc-400">
                <Compass className="h-3 w-3" />
                {Math.round(camera.heading)}° · {Math.round(camera.tilt)}° · {Math.round(camera.range)}m
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {CAMERA_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  disabled={hasCriticalProblem}
                  className="truncate rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-left text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Registro de cobertura visual da malha */}
          <div className="space-y-1.5">
            <p className="text-zinc-400">
              Validação visual da cobertura no lote (prédios e árvores reais):
            </p>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-white/5 p-1">
              <button
                type="button"
                onClick={() => onAssessmentChange('confirmed_3d')}
                className={`rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  assessment === 'confirmed_3d'
                    ? 'bg-emerald-500 text-zinc-950'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                Malha 3D real
              </button>
              <button
                type="button"
                onClick={() => onAssessmentChange('flat_texture')}
                className={`rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  assessment === 'flat_texture'
                    ? 'bg-amber-400 text-zinc-950'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                Textura plana
              </button>
              <button
                type="button"
                onClick={() => onAssessmentChange('no_coverage_or_error')}
                className={`rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  assessment === 'no_coverage_or_error'
                    ? 'bg-rose-500 text-white'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                Sem cobertura
              </button>
            </div>

            {assessment === 'flat_texture' && (
              <p className="rounded-lg border border-amber-500/35 bg-amber-950/45 p-2 text-[11px] leading-relaxed text-amber-100">
                Sinalizado: apenas textura plana / relevo sem volumetria 3D real de prédios e árvores no endereço. Nenhuma maquete substituta foi exibida.
              </p>
            )}
            {assessment === 'no_coverage_or_error' && (
              <p className="rounded-lg border border-rose-500/35 bg-rose-950/45 p-2 text-[11px] leading-relaxed text-rose-100">
                Sinalizado: erro de carregamento ou ausência de cobertura 3D fotorrealista ao redor do lote.
              </p>
            )}
            {assessment === 'confirmed_3d' && (
              <p className="rounded-lg border border-emerald-500/35 bg-emerald-950/45 p-2 text-[11px] leading-relaxed text-emerald-100">
                Entorno real validado com volumetria 3D e rótulos HYBRID. Pronto para receber o código/modelo da torre existente.
              </p>
            )}
          </div>

          {/* Slot reservado para a torre existente */}
          <div className="flex items-start gap-2 border-t border-white/10 pt-2.5 text-[11px] text-zinc-400">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
            <p className="leading-relaxed">
              <span className="font-medium text-zinc-200">Encaixe da torre existente:</span>{' '}
              preparado no slot georreferenciado (<span className="font-mono-tabular">-23.673438, -46.526738</span>) para modelo próprio e unidades clicáveis quando fornecido.
            </p>
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-500">
            <span className="inline-flex items-center gap-1">
              <Crosshair className="h-3 w-3" />
              Arraste para mover · Shift+arraste ou botão direito para orbitar
            </span>
          </div>
        </div>
      )}
    </aside>
  );
}
