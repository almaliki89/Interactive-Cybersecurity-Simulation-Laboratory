import { buildExam, examQuestion } from './examSchema';

const q = examQuestion;

export const SUPPLY_EXAMS = [
  buildExam('sca', [
    q(
      'sca-what',
      'concept',
      ['ما الذي يفعله تحليل تركيب البرمجيات (SCA)؟', 'What does software composition analysis (SCA) do?'],
      [
        ['يقارن المكتبات المستخدمة بقواعد الثغرات', 'It matches the libraries in use against vulnerability data'],
        ['يقرأ شيفرة الفريق فقط', 'It reads only the team code'],
        ['يفحص الشبكة', 'It scans the network'],
        ['يشفّر الحزم', 'It encrypts packages'],
      ],
      0,
      [
        'معظم الشيفرة اليوم مكتبات غيرنا؛ SCA يجيب: أي نسخة نستخدم وهل فيها ثغرة معروفة.',
        'Most code today is someone else library; SCA answers which version is used and whether it carries a known flaw.',
      ],
    ),
    q(
      'sca-transitive',
      'analysis',
      ['لماذا تُفحص التبعيات غير المباشرة أيضاً؟', 'Why are transitive dependencies scanned too?'],
      [
        ['لأن المكتبة التي نستدعيها تجرّ معها مكتبات أخرى ثغراتها تنتقل إلينا', 'A library we call pulls in others whose flaws reach us'],
        ['لأنها أسرع', 'They are faster'],
        ['لأنها بلا ترخيص', 'They carry no licence'],
        ['لأنها لا تُحدَّث', 'They are never updated'],
      ],
      0,
      [
        'التبعية المباشرة سليمة قد تعتمد على نسخة مصابة؛ الأثر يصل إليك في التشغيل.',
        'A clean direct dependency may rely on a vulnerable version; the impact reaches you at runtime.',
      ],
    ),
    q(
      'sca-fix',
      'operations',
      ['ظهرت ثغرة حرجة في تبعية. ما المسار الصحيح؟', 'A critical flaw appears in a dependency. What is the right path?'],
      [
        ['الترقية إلى نسخة مُصلَحة أو تثبيت بديل مع اختبار', 'Upgrade to a fixed release or pin a replacement, then test'],
        ['تجاهلها إن لم تُستغل', 'Ignore it if not exploited'],
        ['حذف الملف فقط', 'Deleting the file only'],
        ['تعطيل الأداة', 'Disabling the tool'],
      ],
      0,
      [
        'التقييم يجمع قابلية الاستغلال مع تعرّضنا الفعلي؛ والترقية تُثبَّت في ملف القفل لمنع الانزلاق.',
        'Triage weighs exploitability against actual exposure; the upgrade is locked in the lockfile to stop drift.',
      ],
    ),
    q(
      'sca-supply',
      'analysis',
      ['كيف يقلل SCA خطر هجمات سلسلة التوريد؟', 'How does SCA reduce supply-chain risk?'],
      [
        ['بكشف تبعيات غير متوقعة أو نسخ مغيّرة', 'By surfacing unexpected dependencies or altered versions'],
        ['بتوقيع الشيفرة تلقائياً', 'By signing code automatically'],
        ['بمنع كل التحديثات', 'By blocking all updates'],
        ['بنسخ الحزم يدوياً', 'By copying packages by hand'],
      ],
      0,
      [
        'الاعتماد الغريب أو اختلاف البصمة إشارة تدخّل؛ مقارنة ملف القفل والبصمة تكشفه.',
        'A strange dependency or a hash mismatch signals interference; lockfile and hash comparison reveal it.',
      ],
    ),
  ]),

  buildExam('sbom', [
    q(
      'sbom-content',
      'concept',
      ['ماذا تحتوي قائمة مكوّنات البرمجية (SBOM)؟', 'What does a software bill of materials list?'],
      [
        ['المكوّنات وإصداراتها وتراخيصها وعلاقاتها', 'Components, versions, licences and relationships'],
        ['كلمات المرور', 'Passwords'],
        ['سجلات الخادم', 'Server logs'],
        ['بيانات المستخدمين', 'User data'],
      ],
      0,
      [
        'القائمة وصف دقيق لما دخل في البناء؛ بدونها لا يمكن الجواب «هل نحن مصابون؟» عند ظهور ثغرة.',
        'The list describes exactly what went into a build; without it, the question "are we affected" has no answer.',
      ],
    ),
    q(
      'sbom-formats',
      'operations',
      ['أي صيغتين شائعتان لقوائم المكوّنات؟', 'Which two formats are common for a BOM?'],
      [
        ['SPDX وCycloneDX', 'SPDX and CycloneDX'],
        ['PDF وDOCX', 'PDF and DOCX'],
        ['CSV وTSV فقط', 'CSV and TSV only'],
        ['YAML وTOML فقط', 'YAML and TOML only'],
      ],
      0,
      [
        'SPDX وCycloneDX معياريان وقابلان للقراءة آلياً، فيمكن ربطهما بأدوات الفحص والمخزون.',
        'SPDX and CycloneDX are standard and machine-readable, so they plug into scanning and inventory tools.',
      ],
    ),
    q(
      'sbom-usage',
      'analysis',
      ['ظهرت ثغرة في مكتبة منتشرة. كيف تساعد SBOM؟', 'A widely used library is found vulnerable. How does a BOM help?'],
      [
        ['تحدد فوراً أي إصدارات ومنتجات تحتويها', 'It immediately shows which versions and products contain it'],
        ['تُصلح الثغرة تلقائياً', 'It patches the flaw automatically'],
        ['تمنع النشر', 'It blocks release'],
        ['تحذف المكتبة', 'It deletes the library'],
      ],
      0,
      [
        'الوقت هو الفارق في الاستجابة؛ البحث في المخزون أسرع بأشواط من السؤال الشفهي لكل فريق.',
        'Time decides the response; searching an inventory beats asking every team by hand.',
      ],
    ),
    q(
      'sbom-freshness',
      'operations',
      ['متى يجب توليد SBOM؟', 'When should a BOM be generated?'],
      [
        ['مع كل بناء كي يطابق ما نُشر فعلاً', 'With every build so it matches what actually shipped'],
        ['مرة واحدة عند بدء المشروع', 'Once when the project starts'],
        ['عند الحاجة فقط', 'Only on request'],
        ['بعد الحادث', 'After an incident'],
      ],
      0,
      [
        'قائمة قديمة تصف نسخة لم تعد تعمل؛ القيمة كلها في مطابقتها للمنتج المنشور.',
        'An old list describes a version that no longer runs; its whole value is matching the released product.',
      ],
    ),
  ]),
];
