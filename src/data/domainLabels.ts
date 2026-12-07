export type DomainKey =
  | 'foundations'
  | 'infrastructure'
  | 'identity'
  | 'appsec'
  | 'crypto'
  | 'secops'
  | 'investigation'
  | 'engineering'
  | 'devsecops'
  | 'containers'
  | 'cloud';

/** Arabic and English labels for every lab domain used by the registry. */
export const DOMAIN_LABEL: Record<DomainKey, [string, string]> = {
  foundations: ['الأساسيات', 'Foundations'],
  infrastructure: ['البنية التحتية', 'Infrastructure'],
  identity: ['الهوية والوصول', 'Identity'],
  appsec: ['أمن التطبيقات', 'Application security'],
  crypto: ['التشفير', 'Cryptography'],
  secops: ['العمليات الأمنية', 'Security operations'],
  investigation: ['التحقيق والاستجابة', 'Investigation'],
  engineering: ['الهندسة الأمنية', 'Security engineering'],
  devsecops: ['DevSecOps وسلسلة التوريد', 'DevSecOps'],
  containers: ['الحاويات والعنقود', 'Containers'],
  cloud: ['السحابة', 'Cloud'],
};

export const DOMAIN_KEYS = Object.keys(DOMAIN_LABEL) as DomainKey[];
