import { buildExam, examQuestion } from './examSchema';

const q = examQuestion;

export const INFRA_MASTER_EXAMS = [
  buildExam('ports_services', [
    q(
      'ports-common',
      'operations',
      ['أي زوج يطابق: SMB وRDP؟', 'Which pair matches: SMB and RDP?'],
      [
        ['445 و3389', '445 and 3389'],
        ['443 و22', '443 and 22'],
        ['139 و8080', '139 and 8080'],
        ['445 و22', '445 and 22'],
      ],
      0,
      [
        'SMB على 445 وRDP على 3389؛ كلاهما من أكثر الخدمات استهدافاً في الشبكات الداخلية.',
        'SMB is 445 and RDP is 3389; both are among the most attacked services on internal networks.',
      ],
    ),
    q(
      'ports-exposure',
      'analysis',
      ['ما أخطر ما في نشر RDP مباشرة على الإنترنت؟', 'What is the worst part of exposing RDP directly to the internet?'],
      [
        ['هجوم كلمات المرور والثغرات قبل المصادقة', 'Password spraying and pre-auth exploits'],
        ['استهلاك عرض النطاق فقط', 'Bandwidth consumption only'],
        ['منع التشفير', 'Blocking encryption'],
        ['تغيير المنافذ تلقائياً', 'Automatic port changes'],
      ],
      0,
      [
        'الخدمة مكشوفة للمهاجمين بلا وسيط؛ الحل بوابة وصول مع MFA لا قاعدة سماح عريضة.',
        'The service is reachable with no intermediary; the fix is an access gateway with MFA, not a broad allow rule.',
      ],
    ),
    q(
      'ports-scan-signal',
      'analysis',
      ['ما الذي يدل عليه مسح منافذ من جهاز داخلي نحو عناوين كثيرة؟', 'What does an internal port scan across many addresses suggest?'],
      [
        ['استطلاع لحركة جانبية قبل استغلال', 'Reconnaissance for lateral movement before exploitation'],
        ['تحديث تلقائي للنظام', 'An automatic system update'],
        ['نسخ احتياطي', 'A backup job'],
        ['ضغط الشبكة', 'Network compression'],
      ],
      0,
      [
        'المسح الداخلي الواسع سلوك غير طبيعي؛ الضابط هو منع الصادر وتقسيم الشبكة وكشف الأنماط.',
        'Broad internal scanning is abnormal; controls are outbound filtering, segmentation and pattern detection.',
      ],
    ),
    q(
      'ports-least-exposure',
      'operations',
      ['خدمة إدارية داخلية. ما أفضل ضابط لتقليل سطح الهجوم؟', 'An internal admin service. Which control best reduces attack surface?'],
      [
        ['السماح من شبكة إدارة محددة عبر VPN أو Bastion', 'Allow only the admin network through VPN or a bastion'],
        ['تغيير المنفذ إلى رقم غريب', 'Moving it to an unusual port'],
        ['إخفاء الشعار', 'Hiding the banner'],
        ['تعطيل السجلات', 'Disabling logging'],
      ],
      0,
      [
        'تغيير المنفذ تعمية لا ضابط؛ التقييد بالمصدر والهوية هو الفصل الحقيقي.',
        'Port obfuscation is not a control; restricting by source and identity is the real separation.',
      ],
    ),
  ]),

  buildExam('nexora_master', [
    q(
      'master-dns-vs-ip',
      'analysis',
      ['المستخدمون يفتحون الخادم بعنوانه IP لكن الاسم يفشل. ما أول احتمال؟', 'Users reach the server by IP but the name fails. What is the first suspect?'],
      [
        ['خطأ في سجل DNS أو خادم الأسماء', 'A bad DNS record or name server'],
        ['انقطاع كابل الشبكة', 'A cut network cable'],
        ['تعطّل القرص', 'A failed disk'],
        ['ضعف كلمة المرور', 'A weak password'],
      ],
      0,
      [
        'الوصول بالـ IP يثبت أن الطبقات الدنيا تعمل؛ الفشل في الاسم يتركّز في التحليل.',
        'Reaching by IP proves the lower layers work, so the failure sits in name resolution.',
      ],
    ),
    q(
      'master-broadcast-storm',
      'analysis',
      ['تباطؤ شبكة فرع كامل مع ارتفاع حزم البث. ما السبب الأرجح؟', 'A whole branch slows down with a flood of broadcast traffic. Most likely cause?'],
      [
        ['حلقة في الطبقة الثانية أو تضخم نطاق البث', 'A layer-two loop or an oversized broadcast domain'],
        ['خطأ في كلمة مرور', 'A wrong password'],
        ['انتهاء شهادة TLS', 'An expired TLS certificate'],
        ['نقص مساحة القرص', 'Low disk space'],
      ],
      0,
      [
        'ارتفاع البث مع تدهور شامل نمط حلقة؛ STP والتقسيم يعالجان السبب لا الأعراض.',
        'Rising broadcast with a global slowdown is a loop pattern; STP and segmentation fix the cause, not the symptom.',
      ],
    ),
    q(
      'master-lateral',
      'analysis',
      ['جهاز موظف مصاب يحاول الاتصال بمنافذ إدارة على خوادم. ما أول إجراء؟', 'An infected workstation probes admin ports on servers. First action?'],
      [
        ['عزل الجهاز ثم جمع الأدلة', 'Isolate the host, then collect evidence'],
        ['إعادة تشغيل الخادم', 'Reboot the server'],
        ['تغيير كلمة مرور المستخدم فقط', 'Reset the user password only'],
        ['انتظار تقرير أسبوعي', 'Wait for the weekly report'],
      ],
      0,
      [
        'العزل يوقف الانتشار ويحفظ الحالة؛ الاستئصال والتغيير يأتيان بعد الفهم.',
        'Isolation stops spread and preserves state; eradication comes after understanding.',
      ],
    ),
    q(
      'master-verify',
      'operations',
      ['بعد إصلاح مسار الشبكة، كيف تثبت أن المشكلة انتهت فعلاً؟', 'After fixing a network path, how do you prove the fix?'],
      [
        ['اختبار من طرف المستخدم مع مطابقة السجلات قبل وبعد', 'Test from the user endpoint and compare logs before and after'],
        ['الاكتفاء بإعادة تشغيل الموجّه', 'Rebooting the router is enough'],
        ['سؤال زميل', 'Asking a colleague'],
        ['تجاهل المشكلة حتى تتكرر', 'Ignore it until it recurs'],
      ],
      0,
      [
        'التحقق من منظور المستخدم مع دليل سجلات هو الفرق بين «أصلحنا» و«نعتقد أننا أصلحنا».',
        'A user-side test with log evidence separates "fixed" from "we think we fixed it".',
      ],
    ),
  ]),
];
