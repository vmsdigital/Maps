import {AltitudeMode, Pin} from '@vis.gl/react-google-maps';
import {Marker3D, Model3D, useMap3D} from '@vis.gl/react-google-maps/3d';
import {SITE_CONFIG} from '../config/siteConfig';
import type {ShowroomTowerIntegration} from './types';

interface TowerSlotProps {
  /** Mantido falso/nulo nesta primeira prévia: nenhuma torre fictícia é renderizada. */
  integration?: ShowroomTowerIntegration | null;
  /** Marcador discreto opcional para conferir a coordenada exata do lote na malha real. */
  showLotPin: boolean;
}

/**
 * Slot reservado exclusivamente para acoplar a torre EXISTENTE do showroom
 * quando o código ou modelo próprio for fornecido.
 * Nesta prévia de validação, nenhuma volumetria ou maquete é inventada.
 */
export function TowerSlot({integration, showLotPin}: TowerSlotProps) {
  const map3d = useMap3D();

  return (
    <>
      {showLotPin && (
        <Marker3D
          position={SITE_CONFIG.coordinates}
          altitudeMode={AltitudeMode.RELATIVE_TO_GROUND}
          extruded
          label="Lote Motiró Parque Central"
        >
          <Pin
            background="#F59E0B"
            borderColor="#FFFBEB"
            glyphColor="#18181B"
            scale={0.95}
          />
        </Marker3D>
      )}

      {/* Encaixe futuro da torre existente (.glb próprio + unidades clicáveis) */}
      {integration?.modelSrc && (
        <Model3D
          src={integration.modelSrc}
          position={integration.anchorPosition}
          altitudeMode={AltitudeMode.RELATIVE_TO_GROUND}
          orientation={integration.orientation}
          scale={integration.scale ?? 1}
          onClick={integration.onModelClick}
        />
      )}

      {integration?.units?.map((unit) => (
        <Marker3D
          key={unit.id}
          position={unit.position}
          altitudeMode={AltitudeMode.RELATIVE_TO_GROUND}
          title={unit.label}
          onClick={() => integration.onUnitSelect?.(unit)}
        />
      ))}

      {map3d && integration?.renderCustomModule
        ? integration.renderCustomModule(map3d)
        : null}
    </>
  );
}
