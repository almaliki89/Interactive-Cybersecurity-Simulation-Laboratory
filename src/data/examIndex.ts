import type { SimulationId } from '../stores/simulationStore';

/**
 * Light index of the labs that have an exam. Kept apart from the question bank so
 * the landing page and the header never pull the full bilingual bank into first paint.
 */
export const EXAM_LAB_IDS: SimulationId[] = [
  'cia_triad',
  'system_internals',
  'subnet_routing',
  'tcp',
  'dns',
  'firewall',
  'linux',
  'windows',
  'networking_map',
  'arp',
  'ipv4',
  'subnetting',
  'routing',
  'switching',
  'vlan',
  'dhcp',
  'nat',
  'udp',
  'ports_services',
  'nexora_master',
  'active_directory',
  'crypto',
  'tls',
  'zero_trust',
  'http',
  'appsec_api',
  'sql_injection',
  'xss',
  'siem',
  'soc',
  'forensics',
  'chain_of_custody',
  'volatility',
  'registry',
  'incident_response',
  'reporting',
  'threat_hunting',
  'mitre_attack',
  'cloud_iam',
  'cloud_trail',
  'cloud_containers',
  'cloud',
  'containers',
  'kubernetes',
  'devsecops',
  'sast',
  'secrets_scan',
  'sca',
  'sbom',
];

export const EXAM_LAB_COUNT = EXAM_LAB_IDS.length;

const EXAM_SET = new Set<string>(EXAM_LAB_IDS);

export const hasLabExam = (labId: string): boolean => EXAM_SET.has(labId);
