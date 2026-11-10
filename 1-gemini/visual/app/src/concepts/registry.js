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
import { createDepartmentOfficeBuilderClass } from '../offices/engine/DepartmentOfficeBuilder.js';

const AIEngineeringOfficeBuilder = createDepartmentOfficeBuilderClass(
  AI_ENGINEERING_DATA,
  AI_ENGINEERING_THEME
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
    initialCamera: { x: 55, y: 385, z: 1850 },
    initialTarget: { x: 55, y: 155, z: 220 }
  },
  'oficina-ai': {
    id: 'oficina-ai',
    number: 5,
    isDepartmentOffice: true,
    officeData: AI_ENGINEERING_DATA,
    officeTheme: AI_ENGINEERING_THEME,
    title: 'Oficina 3D · AI Engineering · Sede DevMinus',
    badge: 'OFICINA PILOTO // AI ENGINEERING · 13 AGENTES 3-CLAUDE',
    subtitle: 'Sala de AI Engineering (12 especialistas + Líder Orion), Pantalla Gigante de Arnés en 5 modos, Pantalla del Creador Juan y Centro de Juegos (Nintendo Switch 2 · GTA 6 recreación estilizada)',
    presetAtmosphere: 'night',
    stages: buildOfficeStagesList(AI_ENGINEERING_DATA),
    BuilderClass: AIEngineeringOfficeBuilder,
    initialCamera: { x: 2.5, y: 11.8, z: 18.2 },
    initialTarget: { x: 2.0, y: 1.5, z: -1.5 }
  }
};
