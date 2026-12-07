import type { SimulationId } from '../stores/simulationStore';
import type { LabExam } from './examSchema';
import { CORE_EXAMS } from './examsCore';
import { INFRA_NET_EXAMS } from './examsInfraNet';
import { INFRA_HOST_EXAMS } from './examsInfraHost';
import { INFRA_ADDR_EXAMS } from './examsInfraAddr';
import { INFRA_PROTO_EXAMS } from './examsInfraProto';
import { INFRA_MASTER_EXAMS } from './examsInfraMaster';
import { IDENTITY_TRUST_EXAMS } from './examsIdentityTrust';
import { APPSEC_EXAMS } from './examsAppsec';
import { SECOPS_EXAMS } from './examsSecops';
import { IR_EXAMS } from './examsIr';
import { HUNTING_CLOUD_EXAMS } from './examsHunting';
import { CLOUD_EXAMS } from './examsCloud';
import { DEVSECOPS_EXAMS } from './examsDevsecops';
import { SUPPLY_EXAMS } from './examsSupply';

/** Labs where a verified challenge exists, so the practical half carries weight. */
const PRACTICAL_LABS = new Set<string>([
  'cia_triad',
  'system_internals',
  'subnet_routing',
  'tcp',
  'dns',
  'firewall',
  'linux',
  'windows',
  'active_directory',
  'crypto',
  'tls',
  'http',
  'appsec_api',
  'siem',
  'soc',
  'forensics',
  'threat_hunting',
  'zero_trust',
  'cloud_iam',
  'kubernetes',
  'devsecops',
]);

const ALL_EXAMS: LabExam[] = [
  ...CORE_EXAMS,
  ...INFRA_NET_EXAMS,
  ...INFRA_HOST_EXAMS,
  ...INFRA_ADDR_EXAMS,
  ...INFRA_PROTO_EXAMS,
  ...INFRA_MASTER_EXAMS,
  ...IDENTITY_TRUST_EXAMS,
  ...APPSEC_EXAMS,
  ...SECOPS_EXAMS,
  ...IR_EXAMS,
  ...HUNTING_CLOUD_EXAMS,
  ...CLOUD_EXAMS,
  ...DEVSECOPS_EXAMS,
  ...SUPPLY_EXAMS,
];

export const LAB_EXAMS: Record<string, LabExam> = Object.fromEntries(
  ALL_EXAMS.map((exam) => [
    exam.labId,
    PRACTICAL_LABS.has(exam.labId) ? { ...exam, practicalWeight: 0.3 } : exam,
  ]),
);

export const getLabExam = (labId: SimulationId): LabExam | undefined => LAB_EXAMS[labId];

export const EXAM_QUESTION_COUNT = ALL_EXAMS.reduce(
  (sum, exam) => sum + exam.questions.length,
  0,
);

export { EXAM_LAB_IDS, EXAM_LAB_COUNT, hasLabExam } from './examIndex';
