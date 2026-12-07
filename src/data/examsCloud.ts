import { buildExam, examQuestion } from './examSchema';

const q = examQuestion;

export const CLOUD_EXAMS = [
  buildExam('cloud_containers', [
    q(
      'cloud-shared-responsibility',
      'concept',
      ['في نموذج المسؤولية المشتركة للسحابة، ما مسؤولية العميل دائماً؟', 'Under cloud shared responsibility, what is always the customer duty?'],
      [
        ['البيانات والهويات والتكوين', 'Data, identities and configuration'],
        ['صيانة مراكز البيانات', 'Maintaining data centres'],
        ['استبدال الأقراص التالفة', 'Replacing failed disks'],
        ['تحديث برامج المحاكاة الافتراضية', 'Patching the hypervisor'],
      ],
      0,
      [
        'المزود يحمي البنية، والعميل يحمي ما يضعه فيها: الهوية والتكوين والبيانات هي الثغرات الواقعية.',
        'The provider secures the infrastructure; the customer secures what is placed on it: identity, configuration and data are where real flaws live.',
      ],
    ),
    q(
      'cloud-sg-nacl',
      'operations',
      ['ما الفرق بين مجموعة الأمان وقائمة تحكم الشبكة؟', 'What separates a security group from a network ACL?'],
      [
        ['الأولى حالة على مستوى المورد والثانية بلا حالة على مستوى الشبكة الفرعية', 'The first is stateful at the resource, the second stateless at the subnet'],
        ['لا فرق', 'No difference'],
        ['الشبكة أسرع دائماً', 'The ACL is always faster'],
        ['الأولى للطبقة الثانية', 'The first is layer two'],
      ],
      0,
      [
        'المجموعة تُطبَّق على المورد وتتذكر الاتصال، والقائمة تُطبَّق على الشبكة الفرعية وتحتاج قاعدتين للاتجاهين.',
        'The group applies to a resource and remembers connections; the ACL applies to a subnet and needs rules for both directions.',
      ],
    ),
    q(
      'cloud-public-storage',
      'analysis',
      ['ما أكثر أسباب تسريب بيانات سحابية شيوعاً؟', 'What is the most common cause of cloud data leaks?'],
      [
        ['تكوين تخزين عام بلا قصد', 'An unintentionally public storage configuration'],
        ['انقطاع الكهرباء', 'Power failure'],
        ['بطء الشبكة', 'Slow network'],
        ['قدم الأجهزة', 'Old hardware'],
      ],
      0,
      [
        'الافتراضيات المفتوحة ومنح الوصول العام أسهل طريق للتسريب؛ الفحص الدوري للتكوين هو الضابط.',
        'Open defaults and public grants are the easiest leak path; continuous configuration checking is the control.',
      ],
    ),
    q(
      'cloud-imds',
      'analysis',
      ['لماذا يُقيَّد الوصول إلى خدمة بيانات المورد من داخل الخادم؟', 'Why is the instance metadata service restricted?'],
      [
        ['لأنها تمنح بيانات اعتماد مؤقتة قد تُستغل من صفحة ويب على نفس الخادم', 'It issues temporary credentials exploitable from a web page on that host'],
        ['لأنها تستهلك الذاكرة', 'It uses memory'],
        ['لأنها تبطئ الإقلاع', 'It slows boot'],
        ['لأنها تسجّل كل شيء', 'It logs everything'],
      ],
      0,
      [
        'ثغرة قراءة ملف أو طلب من الخادم نفسه قد تسحب الصلاحيات؛ التحصين يفرض نسخة مؤمّنة من الخدمة وحدود الطلب.',
        'A file-read bug or a request from the host can pull credentials; hardening enforces the protected version and request limits.',
      ],
    ),
  ]),

  buildExam('cloud', [
    q(
      'cloud-region',
      'concept',
      ['ما أهمية اختيار المنطقة (Region) للبيانات؟', 'Why does region choice matter for data?'],
      [
        ['تحدد أين تُخزَّن البيانات وأي قوانين تسري', 'It decides where data lives and which laws apply'],
        ['تحدد لون الواجهة', 'It sets the UI colour'],
        ['تقلل عدد المستخدمين', 'It reduces users'],
        ['تلغي الحاجة للتشفير', 'It removes the need for encryption'],
      ],
      0,
      [
        'نسخ البيانات إلى منطقة أخرى توسّع نطاق المسؤولية القانونية والمخاطر؛ وهذا قرار تصميم لا إعداد.',
        'Replicating data to another region expands legal scope and exposure; that is a design decision, not a setting.',
      ],
    ),
    q(
      'cloud-backups',
      'operations',
      ['ما الذي يجعل النسخ الاحتياطي السحابي فعّالاً ضد الفدية؟', 'What makes a cloud backup effective against ransomware?'],
      [
        ['نسخة غير قابلة للتعديل ومنفصلة عن بيئة الإنتاج', 'An immutable copy isolated from production'],
        ['نسخة على نفس القرص', 'A copy on the same disk'],
        ['نسخة متصلة بحساب الإنتاج', 'A copy joined to the production account'],
        ['نسخة أسبوعية فقط', 'A weekly copy only'],
      ],
      0,
      [
        'المهاجم يبحث عن النسخ؛ فصلها وقفلها يجعل الحذف أو التشفير غير ممكن.',
        'Attackers hunt backups; separating and locking them makes deletion or encryption impossible.',
      ],
    ),
    q(
      'cloud-least-priv-tags',
      'operations',
      ['ما فائدة الوسوم (Tags) في ضبط الوصول؟', 'How do tags help access control?'],
      [
        ['تسمح بسياسات قائمة على التصنيف بدل أسماء الموارد', 'They allow policies by classification rather than resource names'],
        ['تزيد سرعة القرص', 'They speed up disks'],
        ['تشفّر البيانات', 'They encrypt data'],
        ['تلغي السجلات', 'They remove logs'],
      ],
      0,
      [
        'وسم «بيانات حساسة» يُطبّق عليه ضابط واحد لكل الموارد، فلا تعتمد السياسة على ذاكرة الفريق.',
        'A sensitive-data tag carries one control across resources, so policy no longer rests on the team memory.',
      ],
    ),
    q(
      'cloud-monitor',
      'analysis',
      ['أي مؤشر سحابي يستحق تنبيهاً عاجلاً؟', 'Which cloud signal deserves a prompt alert?'],
      [
        ['ارتفاع مفاجئ في استدعاء واجهات إدارة من عنوان جديد', 'A sudden spike of admin API calls from a new address'],
        ['زيادة عدد الزوار', 'More visitors'],
        ['تحديث صورة الموقع', 'A site image update'],
        ['توسيع القرص', 'Disk expansion'],
      ],
      0,
      [
        'الاستدعاءات الإدارية المفاجئة نمط استطلاع أو تصعيد؛ أثرها على الحساب كله لا مورد واحد.',
        'A sudden burst of admin calls looks like reconnaissance or escalation; its blast radius is the whole account.',
      ],
    ),
  ]),

  buildExam('containers', [
    q(
      'cont-isolation',
      'concept',
      ['على ماذا تعتمد عزل الحاويات؟', 'What does container isolation rely on?'],
      [
        ['خواص النواة مثل النطاقات والحدود المشتركة بين كل الحاويات', 'Kernel features such as namespaces and shared limits'],
        ['محاكاة افتراضية كاملة لكل حاوية', 'A full virtual machine per container'],
        ['جدار حماية خارجي فقط', 'Only an external firewall'],
        ['تشفير القرص', 'Disk encryption'],
      ],
      0,
      [
        'النواة مشتركة، فثغرة تصعيد في النواة تعني خروجاً إلى المضيف؛ لهذا تُسقط القدرات ويُمنع التشغيل كجذر.',
        'The kernel is shared, so a kernel escalation escapes to the host; that is why capabilities are dropped and root is refused.',
      ],
    ),
    q(
      'cont-nonroot',
      'operations',
      ['ما أهم ضبط أمني في تعريف الحاوية؟', 'Which setting matters most in a container definition?'],
      [
        ['التشغيل بمستخدم غير جذر وإسقاط القدرات', 'Running as non-root with capabilities dropped'],
        ['زيادة حجم الصورة', 'A bigger image'],
        ['تعطيل السجلات', 'Disabling logs'],
        ['مشاركة مجلد المضيف كاملاً', 'Mounting the whole host directory'],
      ],
      0,
      [
        'التشغيل كجذر داخل الحاوية يقرّب الاختراق من المضيف؛ إسقاط القدرات يقلّص ما يمكن فعله.',
        'Root inside the container brings a breach close to the host; dropping capabilities shrinks what can be done.',
      ],
    ),
    q(
      'cont-supply-chain',
      'operations',
      ['كيف تُحصَّن سلسلة توريد الصور؟', 'How is the image supply chain hardened?'],
      [
        ['صور أساس دنيا موقّعة تُفحص قبل النشر', 'Minimal, signed base images scanned before release'],
        ['سحب أحدث وسم دائماً بلا فحص', 'Always pulling latest with no scan'],
        ['بناء الصور على جهاز المطور فقط', 'Building only on developer laptops'],
        ['تعطيل التوقيع', 'Disabling signatures'],
      ],
      0,
      [
        'الصورة هي ما سيعمل في الإنتاج؛ فحصها وتوقيعها يمنع نشر مكوّن مجهول.',
        'The image is what runs in production; scanning and signing stop unknown components from shipping.',
      ],
    ),
    q(
      'cont-secrets',
      'analysis',
      ['لماذا يُعدّ وضع كلمة مرور في صورة أو متغير بيئة خطراً؟', 'Why is a password in an image or env var a risk?'],
      [
        ['لأنها تُقرأ من الطبقات أو من أوامر الفحص', 'It can be read from layers or from inspection commands'],
        ['لأنها تبطئ التشغيل', 'It slows start-up'],
        ['لأنها تشغل مساحة', 'It uses space'],
        ['لأنها تمنع النسخ', 'It blocks backups'],
      ],
      0,
      [
        'الطبقات تبقى في السجل، والمتغيرات تُعرض بأمر واحد؛ الحل مدير أسرار بصلاحية مؤقتة.',
        'Layers stay in the registry and env vars show with one command; the fix is a secret manager with short-lived access.',
      ],
    ),
  ]),

  buildExam('kubernetes', [
    q(
      'k8s-rbac',
      'operations',
      ['ما التطبيق الصحيح لصلاحيات في العنقود؟', 'What is correct permission practice in a cluster?'],
      [
        ['أدوار محدودة النطاق لكل خدمة بدل صلاحية عليا', 'Narrow-scoped roles per service instead of cluster-admin'],
        ['منح كل شيء للجميع', 'Grant everything to everyone'],
        ['الاعتماد على مساحة الأسماء فقط', 'Rely on namespaces alone'],
        ['مشاركة حساب خدمة واحد', 'One shared service account'],
      ],
      0,
      [
        'الصلاحية العليا لعبء عمل واحد تعني أن اختراقه يفتح العنقود؛ RBAC يحدد ماذا يقرأ ويكتب.',
        'Cluster-admin on one workload means its compromise opens the cluster; RBAC bounds what it may read and write.',
      ],
    ),
    q(
      'k8s-network-policy',
      'operations',
      ['ما الحالة الافتراضية الآمنة لحركة الحاويات؟', 'What is the safe default for pod traffic?'],
      [
        ['منع كل شيء ثم السماح المطلوب صراحة', 'Deny all, then allow what is required explicitly'],
        ['السماح بين كل الحاويات', 'Allow between all pods'],
        ['السماح من الخارج فقط', 'Allow only inbound'],
        ['تعطيل الشبكة', 'Disable networking'],
      ],
      0,
      [
        'في العنقود الافتراضي تتحادث كل الحاويات؛ سياسة منع افتراضية تمنع الانتشار الجانبي.',
        'By default pods can talk freely; a default-deny policy stops lateral spread.',
      ],
    ),
    q(
      'k8s-security-context',
      'concept',
      ['أي مجموعة إعدادات أمنية لحاوية؟', 'Which security settings belong to a pod?'],
      [
        ['منع الجذر وقراءة فقط للنظام وإسقاط كل القدرات', 'Non-root, read-only root filesystem and all capabilities dropped'],
        ['زيادة عدد النسخ فقط', 'More replicas only'],
        ['تعيين وسم إصدار', 'A version label'],
        ['إطالة مدة الانتظار', 'A longer timeout'],
      ],
      0,
      [
        'هذه الإعدادات تمنع الكتابة على نظام الحاوية وتحدّ ما يمكن تنفيذه بعد أي اختراق.',
        'These settings block writes to the container filesystem and bound what can run after a compromise.',
      ],
    ),
    q(
      'k8s-secrets',
      'analysis',
      ['ما حقيقة الأسرار في العنقود الافتراضي؟', 'What is true of default cluster secrets?'],
      [
        ['مشفرة ترميزاً قابلاً للفك ولا تشفير فعلياً بلا إعداد', 'Base64 encoded, not truly encrypted without configuration'],
        ['مشفرة دائماً بمفتاح خارجي', 'Always encrypted with an external key'],
        ['غير قابلة للقراءة', 'Unreadable'],
        ['محذوفة بعد الاستخدام', 'Deleted after use'],
      ],
      0,
      [
        'الترميز ليس تشفيراً؛ تفعيل تشفير التخزين وضبط RBAC هما ما يحميها فعلاً.',
        'Encoding is not encryption; enabling storage encryption and tightening RBAC is what protects them.',
      ],
    ),
  ]),
];
