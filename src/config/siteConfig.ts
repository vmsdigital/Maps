export const SITE_CONFIG = {
  projectName: 'Motiró Parque Central',
  previewTitle: 'Parque Central 3D',
  addressLine: 'Av. Dr. Antônio Álvaro, 350 · Vila Assunção, Santo André, SP',
  coordinates: {
    lat: -23.673438,
    lng: -46.526738,
    altitude: 0,
  },
} as const;

export interface CameraPreset {
  id: string;
  label: string;
  heading: number;
  tilt: number;
  range: number;
  roll: number;
}

export const INITIAL_CAMERA: CameraPreset = {
  id: 'entorno-padrao',
  label: 'Entorno Padrão',
  heading: 38,
  tilt: 64,
  range: 360,
  roll: 0,
};

export const CAMERA_PRESETS: CameraPreset[] = [
  INITIAL_CAMERA,
  {
    id: 'frente-avenida',
    label: 'Av. Dr. Antônio Álvaro',
    heading: 22,
    tilt: 72,
    range: 220,
    roll: 0,
  },
  {
    id: 'parque-fundos',
    label: 'Parque Central / Fundos',
    heading: 205,
    tilt: 62,
    range: 410,
    roll: 0,
  },
  {
    id: 'implantacao-obliqua',
    label: 'Implantação 45°',
    heading: 0,
    tilt: 45,
    range: 280,
    roll: 0,
  },
];
