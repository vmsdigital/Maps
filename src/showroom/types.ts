/// <reference types="google.maps" />
import type {ReactNode} from 'react';

export interface ShowroomUnitTarget {
  id: string;
  label: string;
  floor: number;
  position: google.maps.LatLngAltitudeLiteral;
  metadata?: Record<string, string | number>;
}

/**
 * Contrato de encaixe para a torre EXISTENTE do showroom Parque Central 3D.
 * Preserva aparência original e unidades clicáveis ao plugar:
 * 1) Um modelo .glb próprio via Model3DInteractiveElement + âncoras clicáveis por unidade, OU
 * 2) Um adaptador/componente customizado sobre o Map3DElement (ex.: WebGL/Three.js existente).
 */
export interface ShowroomTowerIntegration {
  /** URL do arquivo .glb existente da torre, quando fornecido. */
  modelSrc?: string | URL;
  /** Âncora georreferenciada exata da torre no lote. */
  anchorPosition: google.maps.LatLngAltitudeLiteral;
  /** Orientação (heading, tilt, roll) em graus para alinhamento ao alinhamento predial do lote. */
  orientation?: google.maps.Orientation3DLiteral;
  /** Escala uniforme ou por eixo (x, y, z). */
  scale?: number | google.maps.Vector3DLiteral;
  /** Lista opcional de unidades clicáveis associadas ao modelo existente. */
  units?: ShowroomUnitTarget[];
  /** Callback disparado ao clicar na torre ou em uma unidade específica. */
  onUnitSelect?: (unit: ShowroomUnitTarget) => void;
  /** Callback para clique direto no modelo 3D quando usado como Model3DInteractiveElement. */
  onModelClick?: (event: google.maps.maps3d.LocationClickEvent) => void;
  /** Hook opcional para renderizar um módulo/adaptador React existente dentro do contexto Map3D. */
  renderCustomModule?: (map3d: google.maps.maps3d.Map3DElement) => ReactNode;
}
