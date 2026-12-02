import {
  APILoadingStatus,
  APIProvider,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import {
  GestureHandling,
  Map3D,
  type Map3DCameraChangedEvent,
  type Map3DRef,
  type Map3DSteadyChangeEvent,
  MapMode,
} from '@vis.gl/react-google-maps/3d';
import {AlertTriangle} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  type CameraPreset,
  INITIAL_CAMERA,
  SITE_CONFIG,
} from '../config/siteConfig';
import {TowerSlot} from '../showroom/TowerSlot';
import type {ShowroomTowerIntegration} from '../showroom/types';
import {
  type CameraTelemetry,
  type DiagnosticState,
  type MeshAssessment,
  ValidationHud,
} from './ValidationHud';

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

function detectWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGL2RenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('experimental-webgl2'))
    );
  } catch {
    return false;
  }
}

interface Map3DStageProps {
  towerIntegration?: ShowroomTowerIntegration | null;
  runtimeError: string | null;
}

function Map3DStage({towerIntegration, runtimeError}: Map3DStageProps) {
  const apiStatus = useApiLoadingStatus();
  const map3dRef = useRef<Map3DRef | null>(null);

  const webgl2Supported = useMemo(() => detectWebGL2(), []);

  const [isSteady, setIsSteady] = useState(false);
  const [hasSettledOnce, setHasSettledOnce] = useState(false);
  const [stalledWarning, setStalledWarning] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [isOrbiting, setIsOrbiting] = useState(false);
  const [showLotPin, setShowLotPin] = useState(true);
  const [assessment, setAssessment] = useState<MeshAssessment>('pending');

  const [camera, setCamera] = useState<CameraTelemetry>({
    lat: SITE_CONFIG.coordinates.lat,
    lng: SITE_CONFIG.coordinates.lng,
    altitude: SITE_CONFIG.coordinates.altitude,
    heading: INITIAL_CAMERA.heading,
    tilt: INITIAL_CAMERA.tilt,
    range: INITIAL_CAMERA.range,
  });

  // Alerta caso os tiles 3D não estabilizem após 12s
  useEffect(() => {
    if (apiStatus !== APILoadingStatus.LOADED || hasSettledOnce || !webgl2Supported) {
      return;
    }
    const timer = window.setTimeout(() => {
      setStalledWarning(true);
    }, 12000);
    return () => window.clearTimeout(timer);
  }, [apiStatus, hasSettledOnce, webgl2Supported]);

  // Escuta erro de mapId ou erro nativo no elemento <gmp-map-3d>
  useEffect(() => {
    const el = map3dRef.current?.map3d;
    if (!el) return;
    const handleMapIdError = () => {
      setMapError('Erro de Map ID ao inicializar o Map3DElement.');
    };
    el.addEventListener('gmp-map-id-error', handleMapIdError);
    return () => {
      el.removeEventListener('gmp-map-id-error', handleMapIdError);
    };
  }, [apiStatus]);

  const handleCameraChanged = useCallback((ev: Map3DCameraChangedEvent) => {
    const {center, heading, tilt, range} = ev.detail;
    setCamera({
      lat: center.lat,
      lng: center.lng,
      altitude: center.altitude ?? 0,
      heading,
      tilt,
      range,
    });
  }, []);

  const handleSteadyChange = useCallback((ev: Map3DSteadyChangeEvent) => {
    setIsSteady(ev.detail.isSteady);
    if (ev.detail.isSteady) {
      setHasSettledOnce(true);
      setStalledWarning(false);
    }
  }, []);

  const handleMapError = useCallback(() => {
    setMapError(
      'O elemento Map3DElement emitiu gmp-error ao inicializar ou carregar tiles 3D neste endereço.'
    );
  }, []);

  const handleAnimationEnd = useCallback(() => {
    setIsOrbiting(false);
  }, []);

  const handleToggleOrbit = useCallback(() => {
    const instance = map3dRef.current;
    if (!instance) return;

    if (isOrbiting) {
      instance.stopCameraAnimation();
      setIsOrbiting(false);
      return;
    }

    setIsOrbiting(true);
    instance.flyCameraAround({
      camera: {
        center: SITE_CONFIG.coordinates,
        range: camera.range || INITIAL_CAMERA.range,
        tilt: Math.min(Math.max(camera.tilt || INITIAL_CAMERA.tilt, 35), 78),
        heading: camera.heading,
      },
      durationMillis: 28000,
      repeatCount: Number.POSITIVE_INFINITY,
    });
  }, [camera.heading, camera.range, camera.tilt, isOrbiting]);

  const handleRecenter = useCallback(() => {
    const instance = map3dRef.current;
    if (!instance) return;
    instance.stopCameraAnimation();
    setIsOrbiting(false);
    instance.flyCameraTo({
      endCamera: {
        center: SITE_CONFIG.coordinates,
        heading: INITIAL_CAMERA.heading,
        tilt: INITIAL_CAMERA.tilt,
        range: INITIAL_CAMERA.range,
        roll: INITIAL_CAMERA.roll,
      },
      durationMillis: 1200,
    });
  }, []);

  const handleSelectPreset = useCallback((preset: CameraPreset) => {
    const instance = map3dRef.current;
    if (!instance) return;
    instance.stopCameraAnimation();
    setIsOrbiting(false);
    instance.flyCameraTo({
      endCamera: {
        center: SITE_CONFIG.coordinates,
        heading: preset.heading,
        tilt: preset.tilt,
        range: preset.range,
        roll: preset.roll,
      },
      durationMillis: 1300,
    });
  }, []);

  const combinedError = useMemo(() => {
    if (runtimeError) return runtimeError;
    if (mapError) return mapError;
    if (apiStatus === APILoadingStatus.AUTH_FAILURE) {
      return 'Falha de autenticação da Demo Key do Google Maps Platform (AUTH_FAILURE).';
    }
    if (apiStatus === APILoadingStatus.FAILED) {
      return 'Falha ao carregar a Maps JavaScript API (biblioteca maps3d).';
    }
    return null;
  }, [apiStatus, mapError, runtimeError]);

  const diagnostics: DiagnosticState = useMemo(() => {
    let apiState: DiagnosticState['apiState'] = 'loading';
    let apiStatusLabel = 'Carregando maps3d...';

    if (
      apiStatus === APILoadingStatus.FAILED ||
      apiStatus === APILoadingStatus.AUTH_FAILURE ||
      Boolean(combinedError)
    ) {
      apiState = 'error';
      apiStatusLabel =
        apiStatus === APILoadingStatus.AUTH_FAILURE
          ? 'Erro de autenticação'
          : 'Erro de API / Rede';
    } else if (apiStatus === APILoadingStatus.LOADED) {
      apiState = 'ready';
      apiStatusLabel = 'Ativa (HYBRID)';
    }

    return {
      webgl2Supported,
      apiStatusLabel,
      apiState,
      isSteady,
      hasSettledOnce,
      stalledWarning,
      errorMessage: combinedError,
    };
  }, [
    apiStatus,
    combinedError,
    hasSettledOnce,
    isSteady,
    stalledWarning,
    webgl2Supported,
  ]);

  return (
    <div className="relative h-full w-full bg-zinc-950">
      {!webgl2Supported ? (
        <div className="flex h-full w-full items-center justify-center p-6">
          <div className="max-w-lg rounded-xl border border-rose-500/40 bg-zinc-900 p-6 text-zinc-100">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div className="space-y-2 text-sm">
                <h2 className="font-semibold text-white">
                  WebGL2 indisponível neste navegador
                </h2>
                <p className="text-zinc-300">
                  O entorno real do Google Maps 3D fotorrealista (maps3d / Map3DElement) exige aceleração WebGL2 por GPU. Nenhum mapa alternativo, imagem de fundo ou maquete genérica será exibido.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <Map3D
          ref={map3dRef}
          mode={MapMode.HYBRID}
          gestureHandling={GestureHandling.GREEDY}
          defaultCenter={SITE_CONFIG.coordinates}
          defaultHeading={INITIAL_CAMERA.heading}
          defaultTilt={INITIAL_CAMERA.tilt}
          defaultRange={INITIAL_CAMERA.range}
          defaultRoll={INITIAL_CAMERA.roll}
          minTilt={10}
          maxTilt={85}
          minAltitude={0}
          maxAltitude={15000}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          onCameraChanged={handleCameraChanged}
          onSteadyChange={handleSteadyChange}
          onError={handleMapError}
          onAnimationEnd={handleAnimationEnd}
          className="h-full w-full"
        >
          <TowerSlot
            integration={towerIntegration}
            showLotPin={showLotPin}
          />
        </Map3D>
      )}

      <ValidationHud
        diagnostics={diagnostics}
        camera={camera}
        isOrbiting={isOrbiting}
        showLotPin={showLotPin}
        assessment={assessment}
        onAssessmentChange={setAssessment}
        onToggleOrbit={handleToggleOrbit}
        onRecenter={handleRecenter}
        onSelectPreset={handleSelectPreset}
        onToggleLotPin={() => setShowLotPin((prev) => !prev)}
      />
    </div>
  );
}

interface PhotorealisticEnvironmentProps {
  towerIntegration?: ShowroomTowerIntegration | null;
}

export function PhotorealisticEnvironment({
  towerIntegration,
}: PhotorealisticEnvironmentProps) {
  const [providerError, setProviderError] = useState<string | null>(null);

  useEffect(() => {
    const handleRuntimeError = (ev: Event) => {
      const customEv = ev as CustomEvent<{code?: string; message?: string}>;
      if (customEv.detail?.message) {
        setProviderError(customEv.detail.message);
      }
    };
    window.addEventListener('gmp-runtime-error', handleRuntimeError);
    return () => {
      window.removeEventListener('gmp-runtime-error', handleRuntimeError);
    };
  }, []);

  if (!API_KEY) {
    return (
      <main className="flex h-full w-full items-center justify-center bg-zinc-950 p-6 text-zinc-100">
        <div className="max-w-lg rounded-xl border border-rose-500/40 bg-zinc-900 p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div className="space-y-2 text-sm">
              <h1 className="text-base font-semibold text-white">
                Chave VITE_GOOGLE_MAPS_API_KEY não encontrada
              </h1>
              <p className="text-zinc-300">
                A Demo Key gratuita do Google Maps Platform não está configurada neste ambiente. Nenhum mapa substituto ou maquete será renderizado.
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="h-full w-full">
      <APIProvider
        apiKey={API_KEY}
        version="beta"
        libraries={['maps3d']}
        language="pt-BR"
        region="BR"
        onError={(err) => {
          setProviderError(
            err instanceof Error
              ? err.message
              : 'Erro ao carregar a biblioteca maps3d do Google Maps.'
          );
        }}
      >
        <Map3DStage
          towerIntegration={towerIntegration}
          runtimeError={providerError}
        />
      </APIProvider>
    </main>
  );
}
