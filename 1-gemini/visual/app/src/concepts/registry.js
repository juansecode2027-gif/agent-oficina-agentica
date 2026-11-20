import { PIPELINE_STAGES as stages1 } from './concept1_data.js';
import { MegafactoryBuilder as Builder1 } from './concept1_builder.js';

import { PIPELINE_STAGES as stages2 } from './concept2_data.js';
import { MegafactoryBuilder as Builder2 } from './concept2_builder.js';

import { PIPELINE_STAGES_3 as stages3, GIANT_ROBOT_HEIGHT_M } from './concept3_data.js';
import { Concept3Builder as Builder3 } from './concept3_builder.js';

import { PIPELINE_STAGES_4 as stages4 } from './concept4_data.js';
import { Concept4Builder as Builder4 } from './concept4_builder.js';
import { AI_ENGINEERING_DATA, buildOfficeStagesList } from '../offices/departments/ai_engineering_data.js';
import { AI_ENGINEERING_THEME } from '../offices/themes/ai_engineering_theme.js';
import { FRONTEND_UX_DATA } from '../offices/departments/frontend_ux_data.js';
import { FRONTEND_UX_THEME } from '../offices/themes/frontend_ux_theme.js';
import { BACKEND_APIS_DATA } from '../offices/departments/backend_apis_data.js';
import { BACKEND_APIS_THEME } from '../offices/themes/backend_apis_theme.js';
import { QA_TESTING_DATA } from '../offices/departments/qa_testing_data.js';
import { QA_TESTING_THEME } from '../offices/themes/qa_testing_theme.js';
import { CIBERSEGURIDAD_DATA } from '../offices/departments/ciberseguridad_data.js';
import { CIBERSEGURIDAD_THEME } from '../offices/themes/ciberseguridad_theme.js';
import { createDepartmentOfficeBuilderClass } from '../offices/engine/DepartmentOfficeBuilder.js';
import { CicdLineBuilder } from './cicd_line/CicdLineBuilder.js';
import { CICD_STATIONS } from './cicd_line/cicd_data.js';

const AIEngineeringOfficeBuilder = createDepartmentOfficeBuilderClass(
  AI_ENGINEERING_DATA,
  AI_ENGINEERING_THEME
);

const FrontendOfficeBuilder = createDepartmentOfficeBuilderClass(
  FRONTEND_UX_DATA,
  FRONTEND_UX_THEME
);

const BackendOfficeBuilder = createDepartmentOfficeBuilderClass(
  BACKEND_APIS_DATA,
  BACKEND_APIS_THEME
);

const QAOfficeBuilder = createDepartmentOfficeBuilderClass(
  QA_TESTING_DATA,
  QA_TESTING_THEME
);

const CiberseguridadOfficeBuilder = createDepartmentOfficeBuilderClass(
  CIBERSEGURIDAD_DATA,
  CIBERSEGURIDAD_THEME
);

export const CONCEPTS = {
  concept1: {
    id: 'concept1',
    number: 1,
    title: 'Concepto 1: Isla Industrial Costera',
    badge: 'CONCEPTO 01 // HÍBRIDO COSTERO',
    subtitle: 'Eje longitudinal secuencial sobre isla artificial en el Golfo Pérsico',
    presetAtmosphere: 'golden',
    stages: stages1,
    BuilderClass: Builder1,
    initialCamera: { x: -45, y: 115, z: 235 },
    initialTarget: { x: 10, y: 18, z: 0 }
  },
  concept2: {
    id: 'concept2',
    number: 2,
    title: 'Concepto 2: Megacampus Desierto Real (1.5km)',
    badge: 'CONCEPTO 02 // DESIERTO REAL DUBÁI',
    subtitle: 'Dunas de arena dorada, autopista de 8 carriles, bodegas gigantes y Torre DevMinus en Oasis',
    presetAtmosphere: 'desert-sun',
    stages: stages2,
    BuilderClass: Builder2,
    initialCamera: { x: -120, y: 310, z: 820 },
    initialTarget: { x: 60, y: 45, z: -45 }
  },
  concept3: {
    id: 'concept3',
    number: 3,
    title: `Concepto 3: Herradura de Distritos (10 Hangares), Torre DevMinus (770 m) & Robot Gigante IA (${GIANT_ROBOT_HEIGHT_M}m)`,
    badge: 'CONCEPTO 03 // HERRADURA DE DISTRITOS & TORRE DEVMINUS 770M',
    subtitle: `Herradura de 4 distritos y 10 hangares, Plaza Central (300 m radio), Robot IA (${GIANT_ROBOT_HEIGHT_M}m) y Torre DevMinus (770 m)`,
    presetAtmosphere: 'sunset',
    stages: stages3,
    BuilderClass: Builder3,
    initialCamera: { x: 0, y: 420, z: 1350 },
    initialTarget: { x: 0, y: 150, z: -250 }
  },
  concept4: {
    id: 'concept4',
    number: 4,
    title: 'Concepto 4: Distrito Simétrico · Laboratorios de IA y Empresas (U = 132 m)',
    badge: 'CONCEPTO 04 // CAMPUS FRAMEWORKS IA · TORRE 120×120×770M',
    subtitle: 'Sede DevMinus 120×120 m (140 pisos, 13 deptos y agentes IA GPU), 8 hangares en U (4+4), Campus Frameworks de IA junto a Binance, franja verde y 5 fábricas',
    presetAtmosphere: 'noon',
    stages: stages4,
    BuilderClass: Builder4,
    initialCamera: { x: 0, y: 420, z: 1850 },
    initialTarget: { x: 0, y: 155, z: 260 }
  },
  'oficina-ai': {
    id: 'oficina-ai',
    number: 5,
    isDepartmentOffice: true,
    officeData: AI_ENGINEERING_DATA,
    officeTheme: AI_ENGINEERING_THEME,
    title: 'Oficina 3D · AI Engineering y LLMOps',
    badge: 'OFICINA PILOTO // AI ENGINEERING Y LLMOPS',
    subtitle: 'Fábrica de agentes en estudio sobrio: 12 agentes reales de AI Engineering y LLMOps, Cerebro 3D de Juanse, flujo numerado 1→17 y Panel de Agentes',
    presetAtmosphere: 'noon',
    stages: buildOfficeStagesList(AI_ENGINEERING_DATA),
    BuilderClass: AIEngineeringOfficeBuilder,
    initialCamera: { x: 0.0, y: 14.2, z: 24.4 },
    initialTarget: { x: 0.0, y: 1.5, z: -0.6 }
  },
  'oficina-frontend': {
    id: 'oficina-frontend',
    number: 6,
    isDepartmentOffice: true,
    officeData: FRONTEND_UX_DATA,
    officeTheme: FRONTEND_UX_THEME,
    title: 'Oficina 3D · Frontend & UX',
    badge: 'OFICINA DEPARTAMENTAL // FRONTEND & UX',
    subtitle: '7 agentes oficiales de Frontend & UX, maquetas, componentes accesibles, estado reactivo y puertas de aprobación',
    presetAtmosphere: 'noon',
    stages: buildOfficeStagesList(FRONTEND_UX_DATA),
    BuilderClass: FrontendOfficeBuilder,
    initialCamera: { x: 0.0, y: 14.2, z: 24.4 },
    initialTarget: { x: 0.0, y: 1.5, z: -0.6 }
  },
  'oficina-backend': {
    id: 'oficina-backend',
    number: 7,
    isDepartmentOffice: true,
    officeData: BACKEND_APIS_DATA,
    officeTheme: BACKEND_APIS_THEME,
    title: 'Oficina 3D · Backend & APIs',
    badge: 'OFICINA DEPARTAMENTAL // BACKEND & APIS',
    subtitle: '8 agentes oficiales de Backend & APIs, contrato OpenAPI 3.1, persistencia relacional, migraciones y seguridad',
    presetAtmosphere: 'noon',
    stages: buildOfficeStagesList(BACKEND_APIS_DATA),
    BuilderClass: BackendOfficeBuilder,
    initialCamera: { x: 0.0, y: 14.2, z: 24.4 },
    initialTarget: { x: 0.0, y: 1.5, z: -0.6 }
  },
  'oficina-qa': {
    id: 'oficina-qa',
    number: 8,
    isDepartmentOffice: true,
    officeData: QA_TESTING_DATA,
    officeTheme: QA_TESTING_THEME,
    title: 'Oficina 3D · QA & Testing',
    badge: 'OFICINA DEPARTAMENTAL // QA & TESTING',
    subtitle: 'Centro de Calidad, Suites E2E Playwright, Pruebas de Carga k6, Cobertura 98.4% y Quality Gates (Noche y Plata)',
    presetAtmosphere: 'night',
    stages: buildOfficeStagesList(QA_TESTING_DATA),
    BuilderClass: QAOfficeBuilder,
    initialCamera: { x: 0.0, y: 14.2, z: 24.4 },
    initialTarget: { x: 0.0, y: 1.5, z: -0.6 }
  },
  'oficina-ciberseguridad': {
    id: 'oficina-ciberseguridad',
    number: 9,
    isDepartmentOffice: true,
    officeData: CIBERSEGURIDAD_DATA,
    officeTheme: CIBERSEGURIDAD_THEME,
    title: 'Oficina 3D · Ciberseguridad',
    badge: 'OFICINA DEPARTAMENTAL // CIBERSEGURIDAD',
    subtitle: 'Pisos P51–P56 · Ciberdefensa, Respuesta a Incidentes y SOC en Dos Variantes Arquitectónicas (Mañana / Travertino)',
    presetAtmosphere: 'noon',
    stages: buildOfficeStagesList(CIBERSEGURIDAD_DATA),
    BuilderClass: CiberseguridadOfficeBuilder,
    initialCamera: { x: 0.12, y: 1.62, z: 10.5 },
    initialTarget: { x: 0.12, y: 1.60, z: -10.0 }
  },
  'linea-cicd': {
    id: 'linea-cicd',
    number: 10,
    isCicdLine: true,
    title: 'Línea de Producción CI/CD al Aire Libre',
    badge: 'PRODUCCIÓN // CI/CD GITHUB ACTIONS',
    subtitle: 'Línea exterior de 840 m (Z: -220 a +620, eje X: +540): 18 estaciones en 6 fases, banda de flujo y retorno, aprobación humana y tablero final',
    presetAtmosphere: 'noon',
    stages: CICD_STATIONS.map((s) => ({
      id: s.id,
      name: s.name,
      step: s.num,
      badge: s.badge,
      desc: s.simple,
      color: '#00d2ff',
      position: { x: (s.xOffset || 0) + 540, y: 5, z: s.z },
      dimensions: { width: 10, height: 10, depth: 10 },
      cameraOffset: { x: (s.xOffset || 0) + 575, y: 18, z: s.z + 25 },
      interiorCameraOffset: { x: (s.xOffset || 0) + 555, y: 8, z: s.z + 10 }
    })),
    BuilderClass: CicdLineBuilder,
    initialCamera: { x: 960, y: 390, z: 720 },
    initialTarget: { x: 540, y: 25, z: 200 }
  }
};
