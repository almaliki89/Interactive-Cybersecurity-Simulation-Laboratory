import { buildExam, examQuestion } from './examSchema';

const q = examQuestion;

export const CORE_EXAMS = [
  // Foundations
  buildExam('cia_triad', [
    q(
      'cia-integrity-control',
      'concept',
      ['أي ضابط أمني يحمي **السلامة** (Integrity) مباشرة؟', 'Which control protects **integrity** directly?'],
      [
        ['بصمة تجزئة (Hash) تُقارن بعد النقل', 'A hash digest compared after transfer'],
        ['تشفير القرص الكامل', 'Full disk encryption'],
        ['موازنة الحمل بين خادمين', 'Load balancing across two servers'],
        ['نسخ احتياطي يومي', 'A daily backup'],
      ],
      0,
      [
        'التجزئة تكشف أي تغيّر في المحتوى، فتخدم السلامة. التشفير يخدم السرّية، والنسخ يخدم الإتاحة.',
        'A hash reveals any change to the content, so it serves integrity. Encryption serves confidentiality; backups serve availability.',
      ],
    ),
    q(
      'cia-ransomware-impact',
      'analysis',
      ['فيروس فدية شفّر ملفات الخادم وأوقف موقع الشركة. ما العنصر الأكثر تضرراً فوراً؟', 'Ransomware encrypts a server and takes the company site offline. Which element is hit hardest right away?'],
      [
        ['الإتاحة', 'Availability'],
        ['السرّية', 'Confidentiality'],
        ['السلامة فقط', 'Integrity only'],
        ['لا شيء، الملفات موجودة', 'Nothing, the files still exist'],
      ],
      0,
      [
        'الخدمة توقفت، فهذا ضربٌ للإتاحة أولاً؛ والسلامة تضررت أيضاً لأن المحتوى تغيّر. الترتيب يبدأ بالإتاحة.',
        'The service stopped, so availability is struck first; integrity is also damaged because the content changed. Start with availability.',
      ],
    ),
    q(
      'cia-risk-formula',
      'operations',
      ['كيف يُحسب الخطر (Risk) في تحليل المخاطر؟', 'How is risk calculated in risk analysis?'],
      [
        ['احتمال الحدوث × حجم الأثر', 'Likelihood × impact'],
        ['عدد الثغرات ÷ عدد الأنظمة', 'Number of vulnerabilities ÷ number of systems'],
        ['مستوى التهديد − مستوى الضابط', 'Threat level − control level'],
        ['زمن الكشف × عدد السجلات', 'Detection time × number of logs'],
      ],
      0,
      [
        'الخطر = الاحتمال × الأثر. خفض أي منهما يخفض الخطر، وهذا سبب ترجيح الضوابط الوقائية قبل الكشفية.',
        'Risk = likelihood × impact. Lowering either lowers risk, which is why preventive controls are weighed before detective ones.',
      ],
    ),
    q(
      'cia-least-privilege',
      'operations',
      ['موظف دعم يحتاج قراءة سجلات الخادم فقط. ما التطبيق الصحيح؟', 'A support engineer needs only to read server logs. What is the correct application?'],
      [
        ['منحه صلاحية قراءة السجلات فقط', 'Grant read access to the logs only'],
        ['منحه صلاحية مدير لأن الطلب سيتكرر', 'Grant admin because the request will repeat'],
        ['منحه قراءة كل الملفات لتسهيل العمل', 'Grant read on every file for convenience'],
        ['مشاركة حساب مدير مع الفريق', 'Share one admin account with the team'],
      ],
      0,
      [
        'أقل صلاحية (Least Privilege) تعني الحد الأدنى اللازم للمهمة، لا الأسهل ولا الأوسع.',
        'Least privilege means the minimum needed for the task, not the easiest or the broadest.',
      ],
    ),
  ]),

  buildExam('system_internals', [
    q(
      'aslr-purpose',
      'concept',
      ['ما الذي يفعله ASLR؟', 'What does ASLR do?'],
      [
        ['يعشوّش عناوين الذاكرة عند كل تشغيل', 'Randomises memory addresses on every run'],
        ['يشفّر محتوى الذاكرة', 'Encrypts memory contents'],
        ['يمنع الكتابة على المكدس نهائياً', 'Blocks all writes to the stack'],
        ['يزيل الحاجة إلى الصلاحيات', 'Removes the need for permissions'],
      ],
      0,
      [
        'ASLR يغيّر مكان المكدس والكود والمكتبات، فيصعب تثبيت عنوان هدف في هجوم؛ لكنه لا يمنع الكتابة ولا يشفّر شيئاً.',
        'ASLR moves the stack, code and libraries so a hard-coded target address is unreliable; it neither blocks writes nor encrypts anything.',
      ],
    ),
    q(
      'stack-direction',
      'concept',
      ['في معمارية x86، في أي اتجاه ينمو المكدس؟', 'On x86, which way does the stack grow?'],
      [
        ['نحو العناوين الأقل', 'Toward lower addresses'],
        ['نحو العناوين الأعلى', 'Toward higher addresses'],
        ['لا ينمو', 'It does not grow'],
        ['يعتمد على نظام الملفات', 'It depends on the file system'],
      ],
      0,
      [
        'المكدس ينمو نزولاً نحو العناوين الأقل، ولهذا تظهر المتغيرات المحلية على عناوين أقل من الإطار السابق.',
        'The stack grows downward toward lower addresses, which is why locals sit below the previous frame.',
      ],
    ),
    q(
      'rip-control',
      'analysis',
      ['ما السجل الذي يحدد التعليمات التالية التي سينفّذها المعالج؟', 'Which register decides the next instruction the CPU executes?'],
      [
        ['RIP / EIP', 'RIP / EIP'],
        ['RAX', 'RAX'],
        ['RSP', 'RSP'],
        ['RBP', 'RBP'],
      ],
      0,
      [
        'RIP يحمل عنوان التعليمة التالية. السيطرة عليه هي جوهر استغلال تجاوز المكدس.',
        'RIP holds the address of the next instruction. Controlling it is the core of stack-overflow exploitation.',
      ],
    ),
    q(
      'aslr-bypass',
      'analysis',
      ['ما الذي يُبطل فاعلية ASLR غالباً؟', 'What most often defeats ASLR?'],
      [
        ['تسريب عنوان من عملية جارية', 'An address leak from a running process'],
        ['تشغيل البرنامج مرتين', 'Running the program twice'],
        ['رفع الصلاحيات', 'Raising privileges'],
        ['تغيير نظام الملفات', 'Changing the file system'],
      ],
      0,
      [
        'تسريب عنوان واحد يكشف قاعدة المكتبة، فتُحسب بقية العناوين وتُستهدف. لهذا تُعدّ تسريبات العناوين ثغرات بحد ذاتها.',
        'One leaked address reveals the library base, so the remaining addresses follow. Leaks are therefore vulnerabilities in their own right.',
      ],
    ),
  ]),
];
