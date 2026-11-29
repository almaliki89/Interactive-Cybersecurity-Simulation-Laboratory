import React from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import {
  Globe,
  Key,
  Shield,
  ShieldCheck,
  ShieldAlert,
  FileCode,
  Lock,
  Database,
  Layers,
  Server,
  ArrowRight,
  ArrowLeft,
  Activity,
  Radio,
  FileCheck,
  Sliders,
} from 'lucide-react';

interface AppSecWorldMapProps {
  onSelectLab: (labId: string) => void;
}

export const AppSecWorldMap: React.FC<AppSecWorldMapProps> = ({ onSelectLab }) => {
  const language = useSimulationStore((s) => s.language);
  const isAr = language === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const labClusters = [
    {
      clusterNameEn: 'Core Protocol & Session Tier',
      clusterNameAr: 'طبقة البروتوكول والجلسات الأساسية',
      descriptionEn: 'The transport and session foundation governing browser-to-server request security.',
      descriptionAr: 'الأساس التأسيسي لنقل البيانات وإدارة جلسات المستخدم بين المتصفح والخادم.',
      labs: [
        {
          id: 'http_lifecycle',
          titleEn: '1. HTTP Full Lifecycle',
          titleAr: '1. دورة حياة طلب HTTP الكاملة',
          subtitleEn: 'Browser -> DNS -> TCP -> TLS -> Proxy -> App -> DB -> Response',
          subtitleAr: 'المتصفح -> DNS -> TCP -> TLS -> البروكسي -> التطبيق -> قاعدة البيانات',
          icon: Globe,
          category: 'Flagship Pipeline',
        },
        {
          id: 'sessions',
          titleEn: '2. Session & Cookie Security',
          titleAr: '2. أمن الجلسات والكوكيز',
          subtitleEn: 'Session IDs, HttpOnly, Secure, SameSite, Expiration & Rotation',
          subtitleAr: 'معرفات الجلسة، وسمات HttpOnly و Secure و SameSite والتدوير الدوري',
          icon: Key,
          category: 'Identity State',
        },
        {
          id: 'access_control',
          titleEn: '3. Access Control & IDOR',
          titleAr: '3. التحكم بالوصول وحماية IDOR',
          subtitleEn: 'RBAC Roles vs Object-Level Ownership (Alice vs Bob Orders)',
          subtitleAr: 'أدوار RBAC مقابل ملكية الكائنات ومنع الوصول غير المصرح به',
          icon: Lock,
          category: 'Authorization',
        },
      ],
    },
    {
      clusterNameEn: 'Input Validation & Injection Defenses',
      clusterNameAr: 'التحقق من المدخلات والدفاع ضد هجمات الحقن',
      descriptionEn: 'Neutralizing malicious data from crossing into execution contexts.',
      descriptionAr: 'منع تحول البيانات غير الموثوقة إلى أوامر تنفيذية في المتصفح وقاعدة البيانات.',
      labs: [
        {
          id: 'validation',
          titleEn: '4. Input Validation & Schema',
          titleAr: '4. التحقق من المدخلات ومطابقة البنية',
          subtitleEn: 'Normalization, canonicalization, length, range, and type defense',
          subtitleAr: 'توحيد الصيغة وتدقيق الأطوال والنطاقات والأنواع المسموحة',
          icon: Sliders,
          category: 'Sanitization',
        },
        {
          id: 'sqli',
          titleEn: '5. SQL Injection Defense',
          titleAr: '5. الدفاع ضد حقن SQL',
          subtitleEn: 'Unsafe String Concatenation vs Parameterized Prepared Statements',
          subtitleAr: 'الدمج غير الآمن مقابل الاستعلامات المعلمية المجهزة في قاعدة البيانات',
          icon: Database,
          category: 'Injection Shield',
        },
        {
          id: 'xss',
          titleEn: '6. Context-Aware XSS Defense',
          titleAr: '6. الدفاع ضد ثغرات XSS وسياقات العرض',
          subtitleEn: 'HTML Body, Attribute, JavaScript String, and URL Encoding',
          subtitleAr: 'ترميز المخرجات بحسب السياق (HTML, Attributes, JavaScript, URLs)',
          icon: FileCode,
          category: 'DOM Security',
        },
      ],
    },
    {
      clusterNameEn: 'Cross-Origin & Token Security',
      clusterNameAr: 'الأمن بين النطاقات وحماية الرموز المشفرة',
      descriptionEn: 'Governing browser cross-origin boundaries, API tokens, and requests.',
      descriptionAr: 'ضبط حدود المتصفح بين المواقع المختلفة والتحقق الصارم من رموز API.',
      labs: [
        {
          id: 'csrf',
          titleEn: '7. CSRF & SameSite Defenses',
          titleAr: '7. الحماية ضد CSRF وسياسات SameSite',
          subtitleEn: 'Ambient cookie inclusion, SameSite Lax/Strict & Anti-CSRF tokens',
          subtitleAr: 'إرسال الكوكيز التلقائي، سياسات SameSite Lax/Strict ورموز CSRF',
          icon: ShieldCheck,
          category: 'Origin Guard',
        },
        {
          id: 'api_security',
          titleEn: '8. API Gateway & BOLA Security',
          titleAr: '8. أمن بوابات API وتفويض الكائنات',
          subtitleEn: 'Scopes, BOLA/BFLA prevention, schema rules, and versioning',
          subtitleAr: 'صلاحيات Scopes، حماية BOLA/BFLA، وتدقيق مخططات البيانات',
          icon: Radio,
          category: 'REST / GraphQL',
        },
        {
          id: 'jwt',
          titleEn: '9. JWT Token Claims Inspector',
          titleAr: '9. فحص رموز JWT والادعاءات الأمنية',
          subtitleEn: 'Header, Payload, Signature, iss, aud, exp, and alg=none rejection',
          subtitleAr: 'فحص الترويسة والحمولة والتوقيع، والتحقق من iss و aud و exp',
          icon: Key,
          category: 'Token Crypto',
        },
        {
          id: 'cors',
          titleEn: '10. CORS Policy Visualizer',
          titleAr: '10. محاكي سياسات CORS والمجالات المشتركة',
          subtitleEn: 'Preflight (OPTIONS), allowed origins, headers & credential safety',
          subtitleAr: 'الطلبات التمهيدية، النطاقات المصرح بها، وترويسات الأمان',
          icon: Globe,
          category: 'Browser Policy',
        },
      ],
    },
    {
      clusterNameEn: 'Defensive Controls & Infrastructure',
      clusterNameAr: 'الضوابط الدفاعية والبنية التحتية المحمية',
      descriptionEn: 'Edge, host, header, rate limiting, and forensic observability.',
      descriptionAr: 'حماية الطرفيات، الترويسات، تقييد المعدل، والسجلات الأمنية لـ SOC.',
      labs: [
        {
          id: 'file_upload',
          titleEn: '11. File Upload Defense',
          titleAr: '11. تأمين رفع الملفات وتجريد التنفيذ',
          subtitleEn: 'Extensions, magic bytes, isolated storage outside webroot',
          subtitleAr: 'فحص الامتدادات، البايتات السحرية، وعزل مسار التخزين خارج webroot',
          icon: FileCheck,
          category: 'Host Defense',
        },
        {
          id: 'headers',
          titleEn: '12. HTTP Security Headers',
          titleAr: '12. الترويسات الأمنية الدفاعية',
          subtitleEn: 'CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy',
          subtitleAr: 'ضبط CSP و HSTS و nosniff وسياسات الإحالة والصلاحيات',
          icon: Shield,
          category: 'Response Hardening',
        },
        {
          id: 'rate_limiting',
          titleEn: '13. Rate Limiting (Token Bucket)',
          titleAr: '13. تقييد المعدل (Token Bucket & Fixed Window)',
          subtitleEn: 'Burst traffic management, 429 Retry-After, and brute-force mitigation',
          subtitleAr: 'إدارة تدفق الطلبات المفاجئ، رمز 429 ومنع التخمين الشامل',
          icon: Activity,
          category: 'Traffic Guard',
        },
        {
          id: 'app_logging',
          titleEn: '14. AppSec Telemetry & SIEM',
          titleAr: '14. سجلات الأمان والربط مع SIEM',
          subtitleEn: 'Centralized forensic audit logs for auth failures, BOLA & injections',
          subtitleAr: 'سجلات تدقيق مركزية ترصد محاولات الاختراق وتغذي مركز العمليات SOC',
          icon: Server,
          category: 'SIEM / SOC',
        },
        {
          id: 'architecture',
          titleEn: '15. Secure Architecture Designer',
          titleAr: '15. مصمم البنية متعددة الطبقات',
          subtitleEn: 'Edge CDN -> WAF -> Reverse Proxy -> Web App -> API -> DB -> IdP',
          subtitleAr: 'توزيع الضوابط الأمنية على الطبقات المعمارية المناسبة في العمق',
          icon: Layers,
          category: 'Defense in Depth',
        },
      ],
    },
  ];

  const requestStages = [
    'Browser',
    'DNS Lookup',
    'TLS 1.3',
    'Reverse Proxy',
    'Session Guard',
    'AuthZ (RBAC/IDOR)',
    'Input Validation',
    'Parameterized DB',
    'Secure Response',
    'SIEM Logging',
  ];

  return (
    <div className="flex-1 overflow-y-auto p-6 zorg-canvas text-[var(--zorg-text-primary)] select-none">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Hero Header */}
        <div className="rounded-2xl bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] p-6 md:p-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="text-xs font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                {isAr
                  ? 'العالم ٩ · النطاق C (هندسة وأمن تطبيقات الويب) · ZORG'
                  : 'World 9 · Domain C (Web & Application Security) · ZORG'}
              </div>
              <h1 className="text-2xl lg:text-3xl font-black text-[var(--zorg-text-primary)] tracking-tight">
                {isAr ? 'منظومة أمان تطبيقات الويب والدفاع المتكامل' : 'Full-Stack Application Security & Request Lifecycle'}
              </h1>
              <p className="text-sm text-[var(--zorg-text-secondary)] leading-relaxed">
                {isAr
                  ? 'استكشف رحلة طلب HTTP من المتصفح عبر حل DNS ومصافحة TLS والبروكسي العكسي وحتى معالجة الجلسات والتحقق من الصلاحيات واستعلامات قواعد البيانات، مع 15 مختبراً تفاعلياً وتحدي الإنتاج الشامل.'
                  : 'Master the end-to-end HTTP request lifecycle: DNS, TLS, Reverse Proxy, Sessions, RBAC & Ownership, Parameterized DB, and Security Headers across 15 specialized labs.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectLab('challenge')}
              className="px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'بدء التحدي الشامل (Nexora Portal)' : 'Launch Master Challenge'}</span>
              <ArrowIcon className="w-4 h-4 shrink-0" />
            </button>
          </div>

          {/* Global Request Pipeline Concept Bar */}
          <div className="mt-6 pt-5 border-t border-[var(--zorg-border-subtle)]">
            <div className="text-xs font-mono font-semibold text-[var(--zorg-text-muted)] mb-2.5">
              {isAr ? 'مسار معالجة الطلبات الآمن' : 'Secure Request Lifecycle Flow'}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto py-1 text-xs font-mono" dir="ltr">
              {requestStages.map((stage, i, arr) => (
                <React.Fragment key={stage}>
                  <span className="px-2.5 py-1 rounded-md border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-primary)] font-semibold whitespace-nowrap">
                    {stage}
                  </span>
                  {i < arr.length - 1 && (
                    <span className="text-[var(--zorg-text-muted)] font-bold" aria-hidden="true">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* Lab Clusters Grid */}
        <div className="space-y-8">
          {labClusters.map((cluster) => (
            <div key={cluster.clusterNameEn} className="space-y-4">
              <div className="pb-2 border-b border-[var(--zorg-border-subtle)]">
                <h2 className="text-base font-bold text-[var(--zorg-text-primary)]">
                  {isAr ? cluster.clusterNameAr : cluster.clusterNameEn}
                </h2>
                <p className="text-xs text-[var(--zorg-text-muted)] mt-0.5">
                  {isAr ? cluster.descriptionAr : cluster.descriptionEn}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {cluster.labs.map((lab) => {
                  const Icon = lab.icon;
                  return (
                    <button
                      type="button"
                      key={lab.id}
                      onClick={() => onSelectLab(lab.id)}
                      className="group text-start p-5 rounded-xl zorg-card border-[var(--zorg-border-subtle)] hover:border-cyan-500/40 transition-colors flex flex-col justify-between space-y-4 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-3 w-full">
                        <div className="p-2.5 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-cyan-600 dark:text-cyan-400">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-mono font-semibold text-[var(--zorg-text-muted)]">
                          {lab.category}
                        </span>
                      </div>

                      <div className="space-y-1.5 flex-1">
                        <h3 className="font-bold text-sm text-[var(--zorg-text-primary)] group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">
                          {isAr ? lab.titleAr : lab.titleEn}
                        </h3>
                        <p className="text-xs text-[var(--zorg-text-secondary)] leading-relaxed line-clamp-2">
                          {isAr ? lab.subtitleAr : lab.subtitleEn}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[var(--zorg-border-subtle)] flex items-center justify-between text-xs font-semibold text-[var(--zorg-text-muted)] group-hover:text-cyan-600 dark:group-hover:text-cyan-400">
                        <span>{isAr ? 'فتح المختبر' : 'Launch Lab'}</span>
                        <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

