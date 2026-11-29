import React, { useState } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import { AppSecWorldMap } from './AppSecWorldMap';
import { HttpLifecycleLab } from './HttpLifecycleLab';
import { SessionSecurityLab } from './SessionSecurityLab';
import { AccessControlLab } from './AccessControlLab';
import { InputValidationLab } from './InputValidationLab';
import { SqlInjectionConceptLab } from './SqlInjectionConceptLab';
import { XssConceptLab } from './XssConceptLab';
import { CsrfLab } from './CsrfLab';
import { ApiSecurityLab } from './ApiSecurityLab';
import { JwtSecurityLab } from './JwtSecurityLab';
import { CorsLab } from './CorsLab';
import { FileUploadSecurityLab } from './FileUploadSecurityLab';
import { SecurityHeadersLab } from './SecurityHeadersLab';
import { RateLimitingLab } from './RateLimitingLab';
import { AppLoggingLab } from './AppLoggingLab';
import { SecureArchitectureLab } from './SecureArchitectureLab';
import { AppSecMasterChallenge } from './AppSecMasterChallenge';
import { GraphQLApiLab } from './GraphQLApiLab';
import { WasmSecurityLab } from './WasmSecurityLab';
import { ShieldCheck } from 'lucide-react';
import { LabShellBar } from '../../components/ui/LabShellBar';

export const AppSecSimulation: React.FC = () => {
  const language = useSimulationStore((s) => s.language);
  const isAr = language === 'ar';

  const [activeView, setActiveView] = useState<string>('map');

  const navItems = [
    { id: 'map', nameEn: 'World Map', nameAr: 'خارطة المنظومة' },
    { id: 'http_lifecycle', nameEn: 'HTTP Lifecycle', nameAr: 'دورة حياة HTTP' },
    { id: 'sessions', nameEn: 'Sessions', nameAr: 'الجلسات والكوكيز' },
    { id: 'access_control', nameEn: 'Access Control', nameAr: 'التحكم بالوصول' },
    { id: 'validation', nameEn: 'Validation', nameAr: 'تدقيق المدخلات' },
    { id: 'sqli', nameEn: 'SQL Injection', nameAr: 'حقن SQL' },
    { id: 'xss', nameEn: 'XSS Defense', nameAr: 'حماية XSS' },
    { id: 'csrf', nameEn: 'CSRF Defense', nameAr: 'حماية CSRF' },
    { id: 'api_security', nameEn: 'API Security', nameAr: 'أمن API' },
    { id: 'graphql', nameEn: 'GraphQL Security', nameAr: 'أمن GraphQL' },
    { id: 'wasm', nameEn: 'Wasm Security', nameAr: 'أمن WebAssembly' },
    { id: 'jwt', nameEn: 'JWT Tokens', nameAr: 'رموز JWT' },
    { id: 'cors', nameEn: 'CORS Policy', nameAr: 'سياسات CORS' },
    { id: 'file_upload', nameEn: 'File Upload', nameAr: 'رفع الملفات' },
    { id: 'headers', nameEn: 'Security Headers', nameAr: 'الترويسات الأمنية' },
    { id: 'rate_limiting', nameEn: 'Rate Limiting', nameAr: 'تقييد المعدل' },
    { id: 'app_logging', nameEn: 'App Logging', nameAr: 'سجلات التطبيق' },
    { id: 'architecture', nameEn: 'Architecture', nameAr: 'البنية المعمارية' },
    { id: 'challenge', nameEn: 'Master Challenge', nameAr: 'التحدي الشامل' },
  ];

  return (
    <div className="flex-1 flex flex-col h-full zorg-canvas text-[var(--zorg-text-primary)] overflow-hidden select-none">
      <LabShellBar
        barTestId="appsec-shell-bar"
        title={isAr ? 'مختبر أمن التطبيقات والواجهات (AppSec)' : 'Application & API Security Lab'}
        icon={ShieldCheck}
        onBack={activeView !== 'map' ? () => setActiveView('map') : undefined}
        backLabel={isAr ? 'الخريطة' : 'Map'}
        backTestId="appsec-back-to-map-btn"
        tabs={navItems.map((item) => ({
          id: item.id,
          label: isAr ? item.nameAr : item.nameEn,
        }))}
        activeTabId={activeView}
        onSelectTab={setActiveView}
      />

      {/* Main Container Views */}
      <div className="flex-1 overflow-y-auto">
        {activeView === 'map' && (
          <AppSecWorldMap onSelectLab={(labId) => setActiveView(labId)} />
        )}

        {activeView === 'http_lifecycle' && (
          <HttpLifecycleLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToSessions={() => setActiveView('sessions')}
          />
        )}

        {activeView === 'sessions' && (
          <SessionSecurityLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToAuthz={() => setActiveView('access_control')}
          />
        )}

        {activeView === 'access_control' && (
          <AccessControlLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToValidation={() => setActiveView('validation')}
          />
        )}

        {activeView === 'validation' && (
          <InputValidationLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToSqli={() => setActiveView('sqli')}
          />
        )}

        {activeView === 'sqli' && (
          <SqlInjectionConceptLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToXss={() => setActiveView('xss')}
          />
        )}

        {activeView === 'xss' && (
          <XssConceptLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToCsrf={() => setActiveView('csrf')}
          />
        )}

        {activeView === 'csrf' && (
          <CsrfLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToApi={() => setActiveView('api_security')}
          />
        )}

        {activeView === 'api_security' && (
          <ApiSecurityLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToJwt={() => setActiveView('jwt')}
          />
        )}

        {activeView === 'jwt' && (
          <JwtSecurityLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToCors={() => setActiveView('cors')}
          />
        )}

        {activeView === 'cors' && (
          <CorsLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToFileUpload={() => setActiveView('file_upload')}
          />
        )}

        {activeView === 'file_upload' && (
          <FileUploadSecurityLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToHeaders={() => setActiveView('headers')}
          />
        )}

        {activeView === 'headers' && (
          <SecurityHeadersLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToRateLimiting={() => setActiveView('rate_limiting')}
          />
        )}

        {activeView === 'rate_limiting' && (
          <RateLimitingLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToLogging={() => setActiveView('app_logging')}
          />
        )}

        {activeView === 'app_logging' && (
          <AppLoggingLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToArchitecture={() => setActiveView('architecture')}
          />
        )}

        {activeView === 'architecture' && (
          <SecureArchitectureLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToChallenge={() => setActiveView('challenge')}
          />
        )}

        {activeView === 'graphql' && <GraphQLApiLab language={language} />}

        {activeView === 'wasm' && <WasmSecurityLab language={language} />}

        {activeView === 'challenge' && (
          <AppSecMasterChallenge
            onBackToMap={() => setActiveView('map')}
            onNavigateToLab={(labId) => setActiveView(labId)}
          />
        )}
      </div>
    </div>
  );
};
