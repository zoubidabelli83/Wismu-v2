import type { Language, RouteId } from '../types/navigation.ts';

export type KnowledgeCategory = 'framework' | 'taxonomy' | 'standard' | 'evaluation';

export type TemplateCategory = 'objectives' | 'planning' | 'assessment' | 'quality' | 'reflection';

export interface LocalizedText {
  en: string;
  fr: string;
  ar: string;
}

export interface LocalizedList {
  en: string[];
  fr: string[];
  ar: string[];
}

export interface KnowledgeEntry {
  id: string;
  category: KnowledgeCategory;
  year: string;
  authors: string;
  title: LocalizedText;
  summary: LocalizedText;
  corePrinciples: LocalizedList;
  whenToUse: LocalizedText;
  wismuApplication: LocalizedText;
  citation: string;
  relatedStudios: RouteId[];
  tags: string[];
}

export interface KnowledgeTemplate {
  id: string;
  category: TemplateCategory;
  title: LocalizedText;
  description: LocalizedText;
  relatedStudio: RouteId;
  content: LocalizedText;
}

export const KNOWLEDGE_CATEGORY_LABELS: Record<KnowledgeCategory, LocalizedText> = {
  framework: {
    en: 'Design Framework',
    fr: 'Cadre de conception',
    ar: 'إطار تصميم',
  },
  taxonomy: {
    en: 'Learning Taxonomy',
    fr: 'Taxonomie pédagogique',
    ar: 'تصنيف تعليمي',
  },
  standard: {
    en: 'Accessibility & Standard',
    fr: 'Norme et accessibilité',
    ar: 'معيار وإتاحة',
  },
  evaluation: {
    en: 'Evaluation & Quality',
    fr: 'Évaluation et qualité',
    ar: 'تقييم وجودة',
  },
};

export const KNOWLEDGE_CATEGORY_BADGE: Record<
  KnowledgeCategory,
  'navy' | 'teal' | 'gold' | 'neutral'
> = {
  framework: 'navy',
  taxonomy: 'teal',
  standard: 'gold',
  evaluation: 'neutral',
};

export const TEMPLATE_CATEGORY_LABELS: Record<TemplateCategory, LocalizedText> = {
  objectives: {
    en: 'Objectives',
    fr: 'Objectifs',
    ar: 'الأهداف',
  },
  planning: {
    en: 'Lesson Planning',
    fr: 'Planification',
    ar: 'تخطيط الدروس',
  },
  assessment: {
    en: 'Assessment & Rubrics',
    fr: 'Évaluation et grilles',
    ar: 'التقييم والسلالم',
  },
  quality: {
    en: 'Quality & Inclusion',
    fr: 'Qualité et inclusion',
    ar: 'الجودة والشمول',
  },
  reflection: {
    en: 'Reflection',
    fr: 'Réflexion',
    ar: 'التأمل المهني',
  },
};

export const KNOWLEDGE_ENTRIES: KnowledgeEntry[] = [
  {
    id: 'backward-design',
    category: 'framework',
    year: '2005',
    authors: 'Grant Wiggins & Jay McTighe',
    title: {
      en: 'Backward Design (Understanding by Design)',
      fr: 'Conception à rebours (Understanding by Design)',
      ar: 'التصميم العكسي (Understanding by Design)',
    },
    summary: {
      en: 'A three-stage curriculum planning approach that defines desired learning results first, determines acceptable evidence of mastery second, and plans instructional experiences last.',
      fr: 'Approche en trois étapes définissant d’abord les résultats visés, puis les preuves d’apprentissage acceptables, et enfin les activités pédagogiques.',
      ar: 'منهجية تخطيط من ثلاث مراحل تبدأ بتحديد مخرجات التعلّم المنشودة، ثم أدلة الإتقان المقبولة، وأخيراً تخطيط الخبرات والأنشطة التعليمية.',
    },
    corePrinciples: {
      en: [
        'Start with enduring understandings and measurable outcomes before choosing topics or readings.',
        'Specify authentic assessment evidence before drafting slides or lectures.',
        'Select content and learning activities solely to equip learners to succeed on the target evidence.',
      ],
      fr: [
        'Commencer par les acquis durables et mesurables avant de choisir les contenus.',
        'Définir les preuves d’évaluation authentiques avant de rédiger les supports.',
        'Choisir les activités et contenus uniquement pour préparer à l’évaluation visée.',
      ],
      ar: [
        'البدء بالفهم العميق والمخرجات القابلة للقياس قبل اختيار الموضوعات أو المراجع.',
        'تحديد أدلة التقييم الأصيلة قبل إعداد الشرائح أو المحاضرات.',
        'اختيار المحتوى والأنشطة لتمكين المتعلّمين من تحقيق معايير الإتقان المستهدفة.',
      ],
    },
    whenToUse: {
      en: 'Ideal when designing new university courses, professional workshops, or revising content-heavy syllabi that lack clear assessment alignment.',
      fr: 'Idéal pour concevoir de nouveaux cours universitaires ou réaligner des programmes trop centrés sur le volume de contenu.',
      ar: 'مثالي عند تصميم مقررات جامعية جديدة أو ورش عمل مهنية أو مراجعة مناهج مكدسة بالمحتوى وضعيفة الارتباط بالتقييم.',
    },
    wismuApplication: {
      en: 'Follow the sequence Objectives Studio → Assessment Studio → Learning Architect → Content & Activity Studios to enforce backward alignment.',
      fr: 'Suivez la séquence Objectifs → Évaluation → Architecte → Contenu et Activités pour garantir l’alignement à rebours.',
      ar: 'اتّبع التسلسل: استوديو الأهداف ← استوديو التقييم ← معمارية المقرر ← استوديوهات المحتوى والأنشطة.',
    },
    citation:
      'Wiggins, G., & McTighe, J. (2005). Understanding by design (2nd ed.). ASCD.',
    relatedStudios: ['objectives', 'assessment', 'architect'],
    tags: ['ubd', 'alignment', 'curriculum', 'outcomes'],
  },
  {
    id: 'revised-bloom',
    category: 'taxonomy',
    year: '2001',
    authors: 'Lorin W. Anderson & David R. Krathwohl',
    title: {
      en: 'Revised Bloom’s Taxonomy',
      fr: 'Taxonomie de Bloom révisée',
      ar: 'تصنيف بلوم المعدّل',
    },
    summary: {
      en: 'Classifies cognitive learning objectives across six ascending process levels—Remember, Understand, Apply, Analyze, Evaluate, and Create—using observable action verbs.',
      fr: 'Classe les objectifs cognitifs selon six niveaux croissants — Mémoriser, Comprendre, Appliquer, Analyser, Évaluer et Créer — à l’aide de verbes d’action observables.',
      ar: 'يصنّف الأهداف المعرفية عبر ستة مستويات متدرجة — التذكّر، الفهم، التطبيق، التحليل، التقويم، والإبداع — باستخدام أفعال سلوكية قابلة للملاحظة.',
    },
    corePrinciples: {
      en: [
        'Express learning outcomes with observable, measurable verbs rather than vague verbs like "know" or "understand".',
        'Distinguish factual, conceptual, procedural, and metacognitive knowledge dimensions.',
        'Balance lower-order foundational checks with higher-order application and synthesis tasks.',
      ],
      fr: [
        'Formuler les acquis avec des verbes observables plutôt que des verbes vagues comme « connaître » ou « comprendre ».',
        'Distinguer les connaissances factuelles, conceptuelles, procédurales et métacognitives.',
        'Équilibrer les tâches de base avec l’analyse, l’évaluation et la création.',
      ],
      ar: [
        'صياغة المخرجات بأفعال قابلة للقياس بدلاً من الأفعال الغامضة مثل «يعرف» أو «يفهم».',
        'التمييز بين المعرفة الواقعية والمفاهيمية والإجرائية وما وراء المعرفية.',
        'موازنة أسئلة التذكّر الأساسية مع مهام التطبيق والتحليل والتركيب.',
      ],
    },
    whenToUse: {
      en: 'Use whenever writing, auditing, or scaffolding course and session learning objectives and matching exam difficulty to stated goals.',
      fr: 'À utiliser pour rédiger, auditer et hiérarchiser les objectifs d’apprentissage et calibrer les examens.',
      ar: 'يُستخدم عند صياغة أو تدقيق أهداف المقررات والجلسات ومواءمة مستوى صعوبة التقييمات معها.',
    },
    wismuApplication: {
      en: 'WISMU’s Objectives Studio automatically validates action verbs against Revised Bloom levels and flags vague wording before you save.',
      fr: 'Le studio Objectifs de WISMU valide automatiquement vos verbes d’action selon Bloom révisé et signale les formulations vagues.',
      ar: 'يتحقّق استوديو الأهداف تلقائياً من الأفعال وفق تصنيف بلوم المعدّل وينبّهك إلى الصياغات غير القابلة للقياس.',
    },
    citation:
      'Anderson, L. W., & Krathwohl, D. R. (Eds.). (2001). A taxonomy for learning, teaching, and assessing: A revision of Bloom’s taxonomy of educational objectives. Longman.',
    relatedStudios: ['objectives', 'assessment', 'quality'],
    tags: ['bloom', 'verbs', 'cognitive', 'measurability'],
  },
  {
    id: 'constructive-alignment',
    category: 'framework',
    year: '1996',
    authors: 'John Biggs',
    title: {
      en: 'Constructive Alignment',
      fr: 'Alignement constructiviste',
      ar: 'المواءمة البنّاءة',
    },
    summary: {
      en: 'Ensures coherent linkage across intended learning outcomes (ILOs), teaching/learning activities (TLAs), and assessment tasks (ATs) so learners actively construct meaning.',
      fr: 'Garantit la cohérence entre acquis visés, activités d’apprentissage et tâches d’évaluation afin que l’apprenant construise activement le sens.',
      ar: 'تضمن الترابط المنهجي بين مخرجات التعلّم المستهدفة، وأنشطة التعلّم والتدريس، ومهام التقييم ليبني المتعلّم المعرفة بفاعلية.',
    },
    corePrinciples: {
      en: [
        'Every assessment task should directly measure one or more stated learning outcomes.',
        'Every learning activity should rehearse the exact performance required in the assessment.',
        'No orphaned objectives (unassessed) and no surprise assessments (unpracticed).',
      ],
      fr: [
        'Chaque évaluation doit mesurer directement un ou plusieurs acquis déclarés.',
        'Chaque activité doit entraîner exactement la compétence évaluée.',
        'Éviter les objectifs sans évaluation et les évaluations sans préparation préalable.',
      ],
      ar: [
        'يجب أن يقيس كل تقييم مخرج تعلّم محدداً بشكل مباشر.',
        'يجب أن تدرّب الأنشطة المتعلّم على نفس الأداء المطلوب في التقييم.',
        'تجنّب الأهداف اليتيمة غير المقيّمة أو التقييمات المفاجئة غير المتدرَّب عليها.',
      ],
    },
    whenToUse: {
      en: 'Essential during curriculum accreditation reviews, course quality audits, and redesigning assessments for authentic competency verification.',
      fr: 'Indispensable lors des audits d’accréditation, revues qualité et refontes d’évaluation.',
      ar: 'ضروري أثناء مراجعات الاعتماد الأكاديمي وتدقيق جودة المقررات وإعادة تصميم التقييمات.',
    },
    wismuApplication: {
      en: 'Run the Quality Assurance Studio alignment check to detect objectives missing content, activities, or assessments.',
      fr: 'Lancez le contrôle d’alignement du studio Qualité pour repérer les objectifs dépourvus de contenu, d’activité ou d’évaluation.',
      ar: 'شغّل فحص المواءمة في استوديو الجودة لاكتشاف أي أهداف تفتقر إلى محتوى أو أنشطة أو تقييمات مرتبطة.',
    },
    citation:
      'Biggs, J. (1996). Enhancing teaching through constructive alignment. Higher Education, 32(3), 347–364.',
    relatedStudios: ['objectives', 'activity', 'assessment', 'quality'],
    tags: ['biggs', 'alignment', 'accreditation', 'coherence'],
  },
  {
    id: 'addie',
    category: 'framework',
    year: '2009',
    authors: 'Robert Maribe Branch (building on Branson et al., 1975)',
    title: {
      en: 'ADDIE Instructional Design Process',
      fr: 'Modèle ADDIE',
      ar: 'نموذج ADDIE للتصميم التعليمي',
    },
    summary: {
      en: 'An iterative five-phase lifecycle—Analyze, Design, Develop, Implement, Evaluate—providing disciplined governance from needs analysis through continuous improvement.',
      fr: 'Cycle itératif en cinq phases — Analyser, Concevoir, Développer, Mettre en œuvre, Évaluer — structurant la gouvernance pédagogique de bout en bout.',
      ar: 'دورة تصميم تكرارية من خمس مراحل — التحليل، التصميم، التطوير، التنفيذ، والتقويم — لضبط الجودة من تحليل الاحتياجات حتى التحسين المستمر.',
    },
    corePrinciples: {
      en: [
        'Validate learner needs, prior knowledge, and constraints before writing materials.',
        'Treat evaluation as continuous across every phase, not only at course completion.',
        'Iterate based on real evidence from learner performance and educator reflection.',
      ],
      fr: [
        'Valider les besoins, prérequis et contraintes avant la production des supports.',
        'Intégrer l’évaluation à chaque étape et non uniquement en fin de parcours.',
        'Itérer à partir des preuves réelles de progression et de rétroaction.',
      ],
      ar: [
        'التحقّق من احتياجات المتعلّمين ومعارفهم السابقة والقيود قبل إنتاج المواد.',
        'اعتماد التقويم المستمر في جميع المراحل لا في نهاية المقرر فقط.',
        'التطوير المتكرر استناداً إلى نتائج الأداء والتغذية الراجعة الفعلية.',
      ],
    },
    whenToUse: {
      en: 'Best suited for multi-week programmes, institutional training initiatives, and collaborative design teams needing clear stage gates.',
      fr: 'Adapté aux programmes longs, formations institutionnelles et équipes nécessitant des jalons clairs.',
      ar: 'مناسب للبرامج متعددة الأسابيع والمبادرات التدريبية المؤسسية التي تتطلب مراحل مراجعة واضحة.',
    },
    wismuApplication: {
      en: 'WISMU’s three studio pillars (Structure, Creation, Development) directly operationalize ADDIE from Needs Analysis to Improvement tracking.',
      fr: 'Les trois piliers de WISMU (Structure, Création, Développement) concrétisent directement le cycle ADDIE.',
      ar: 'تجسّد محاور WISMU الثلاثة (البنية، الإنتاج، التطوير) مراحل ADDIE بشكل عملي متكامل.',
    },
    citation:
      'Branch, R. M. (2009). Instructional design: The ADDIE approach. Springer.',
    relatedStudios: ['concept', 'needs-analysis', 'architect', 'improvement'],
    tags: ['addie', 'lifecycle', 'governance', 'iteration'],
  },
  {
    id: 'merrill-first-principles',
    category: 'framework',
    year: '2002',
    authors: 'M. David Merrill',
    title: {
      en: 'Merrill’s First Principles of Instruction',
      fr: 'Premiers principes de l’instruction de Merrill',
      ar: 'المبادئ الأولى للتدريس (ميريل)',
    },
    summary: {
      en: 'Synthesizes research-backed teaching design into five essentials: problem-centered tasks, activation of prior knowledge, demonstration, application with coaching, and integration.',
      fr: 'Synthétise la recherche en cinq leviers : tâches centrées sur des problèmes réels, activation des prérequis, démonstration, application guidée et intégration.',
      ar: 'يُلخّص أبحاث التصميم الفعّال في خمسة مبادئ: التعلّم المتمركز حول المشكلات، وتفعيل المعرفة السابقة، والعرض التوضيحي، والتطبيق الموجّه، والدمج في الواقع.',
    },
    corePrinciples: {
      en: [
        'Anchor instruction in authentic, progressively complex real-world problems.',
        'Activate relevant prior experience before introducing new terminology or models.',
        'Move quickly from showing worked examples (demonstration) to coached learner practice (application).',
      ],
      fr: [
        'Ancrer l’enseignement dans des problèmes authentiques de complexité croissante.',
        'Activer les expériences antérieures avant d’introduire les nouveaux concepts.',
        'Passer rapidement de l’exemple résolu à la pratique accompagnée.',
      ],
      ar: [
        'ربط التدريس بمشكلات واقعية تتدرّج في مستوى الصعوبة.',
        'تفعيل الخبرات والمعارف السابقة قبل تقديم المصطلحات الجديدة.',
        'الانتقال المتوازن من الأمثلة التوضيحية إلى الممارسة التطبيقية مع تغذية راجعة.',
      ],
    },
    whenToUse: {
      en: 'Effective for applied sciences, professional skills training, workshops, and blended sequences where transfer to practice matters most.',
      fr: 'Efficace pour les sciences appliquées, formations professionnelles et séquences hybrides orientées pratique.',
      ar: 'فعّال في العلوم التطبيقية والتدريب المهني والورش العملية التي تستهدف نقل الأثر إلى بيئة العمل.',
    },
    wismuApplication: {
      en: 'Pair Content Studio explanations + concrete examples (Demonstration) with Activity Studio practical tasks (Application).',
      fr: 'Associez explications et exemples du studio Contenu (Démonstration) aux tâches pratiques du studio Activités (Application).',
      ar: 'اجمع بين الشرح والمثال التطبيقي في استوديو المحتوى والمهام العملية في استوديو الأنشطة.',
    },
    citation:
      'Merrill, M. D. (2002). First principles of instruction. Educational Technology Research and Development, 50(3), 43–59.',
    relatedStudios: ['content', 'activity', 'methodology'],
    tags: ['merrill', 'problem-centered', 'practice', 'transfer'],
  },
  {
    id: 'udl',
    category: 'standard',
    year: '2018',
    authors: 'CAST',
    title: {
      en: 'Universal Design for Learning (UDL)',
      fr: 'Conception universelle de l’apprentissage (CUA)',
      ar: 'التصميم الشامل للتعلّم (UDL)',
    },
    summary: {
      en: 'A research-based accessibility and inclusion framework offering multiple means of engagement, representation, and action/expression to reduce barriers for diverse learners.',
      fr: 'Cadre d’inclusion proposant des moyens multiples d’engagement, de représentation et d’expression afin de réduire les obstacles pour tous les apprenants.',
      ar: 'إطار شمولي يوفّر سبلاً متعددة للانخراط، وتمثيل المحتوى، والتعبير عن التعلّم لتقليل العوائق أمام جميع المتعلّمين.',
    },
    corePrinciples: {
      en: [
        'Multiple means of engagement: offer choice, clear relevance, and low-stakes formative checkpoints.',
        'Multiple means of representation: combine clear text, diagrams, worked examples, and concise summaries.',
        'Multiple means of expression: allow varied ways to demonstrate mastery while holding standards constant.',
      ],
      fr: [
        'Engagement multiple : choix, sens concret et jalons formatifs rassurants.',
        'Représentation multiple : combiner textes clairs, schémas, exemples et synthèses.',
        'Expression multiple : diversifier les modalités de démonstration à exigences constantes.',
      ],
      ar: [
        'سبل متعددة للانخراط: إتاحة الاختيار وتوضيح الأهمية وتقديم محطات تكوينية داعمة.',
        'سبل متعددة للتمثيل: دمج النص الواضح والأمثلة التوضيحية والملخصات المركزة.',
        'سبل متعددة للتعبير: تنويع طرق إثبات الإتقان مع ثبات المعايير الأكاديمية.',
      ],
    },
    whenToUse: {
      en: 'Apply to every course and resource—especially multilingual, large-enrollment, or blended programmes serving heterogeneous learner profiles.',
      fr: 'À appliquer à tout cours, particulièrement dans les cohortes multilingues, nombreuses ou hybrides.',
      ar: 'يُطبَّق على جميع المقررات والموارد، خاصةً في البيئات متعددة اللغات أو الفصول الكبيرة ذات الخلفيات المتنوعة.',
    },
    wismuApplication: {
      en: 'Generate multilingual resources (EN/FR/AR) in Resource Studio and verify inclusion criteria in Quality Studio.',
      fr: 'Générez des supports multilingues (EN/FR/AR) dans le studio Ressources et vérifiez l’inclusion dans le studio Qualité.',
      ar: 'أنتج موارد متعددة اللغات في استوديو الموارد وتحقق من معايير الشمولية في استوديو الجودة.',
    },
    citation:
      'CAST. (2018). Universal Design for Learning guidelines version 2.2. http://udlguidelines.cast.org',
    relatedStudios: ['content', 'activity', 'resources', 'quality'],
    tags: ['udl', 'accessibility', 'inclusion', 'multilingual'],
  },
  {
    id: 'gagne-nine-events',
    category: 'framework',
    year: '1985',
    authors: 'Robert M. Gagné',
    title: {
      en: 'Gagné’s Nine Events of Instruction',
      fr: 'Les neuf événements d’apprentissage de Gagné',
      ar: 'أحداث التدريس التسعة (غانييه)',
    },
    summary: {
      en: 'A practical lesson-level sequence linking external instructional events to internal cognitive processing—from gaining attention and stating objectives to feedback and retention.',
      fr: 'Séquence de leçon reliant les événements pédagogiques aux processus cognitifs internes, de l’attention initiale à la rétroaction et au transfert.',
      ar: 'تسلسل عملي على مستوى الدرس يربط الخطوات التدريسية بالعمليات المعرفية الداخلية، من جذب الانتباه وحتى التغذية الراجعة ونقل الأثر.',
    },
    corePrinciples: {
      en: [
        'Open sessions by capturing attention, sharing objectives, and recalling prerequisite concepts.',
        'Deliver clear content with guided cues, active learner practice, and timely corrective feedback.',
        'Close with mastery checks and prompts supporting retention and real-world transfer.',
      ],
      fr: [
        'Ouvrir la séance en captant l’attention, énonçant les objectifs et rappelant les prérequis.',
        'Présenter le contenu avec guidage, pratique active et rétroaction corrective rapide.',
        'Conclure par une vérification d’acquis et des pistes de transfert.',
      ],
      ar: [
        'افتتاح الجلسة بجذب الانتباه وإعلان الأهداف واسترجاع المتطلبات السابقة.',
        'تقديم المحتوى مع التوجيه والممارسة النشطة والتغذية الراجعة الفورية.',
        'اختتام الجلسة بتقييم الإتقان وتعزيز الاحتفاظ بالتعلّم وتطبيقه.',
      ],
    },
    whenToUse: {
      en: 'Use when structuring individual lectures, seminar scripts, micro-learning lessons, or trainer guides.',
      fr: 'Idéal pour structurer un cours magistral, un séminaire, un module court ou un guide formateur.',
      ar: 'يُستخدم عند هيكلة محاضرة واحدة، أو جلسة تدريبية، أو درس تعلّم مصغّر، أو دليل مدرّب.',
    },
    wismuApplication: {
      en: 'Use Learning Architect to pace session durations and Content Studio to structure explanations, worked examples, and takeaways.',
      fr: 'Utilisez l’Architecte pour rythmer la séance et le studio Contenu pour structurer explications, exemples et synthèses.',
      ar: 'استخدم معمارية المقرر لتوزيع زمن الجلسة واستوديو المحتوى لترتيب الشروح والأمثلة والخلاصات.',
    },
    citation:
      'Gagné, R. M. (1985). The conditions of learning and theory of instruction (4th ed.). Holt, Rinehart and Winston.',
    relatedStudios: ['architect', 'content', 'resources'],
    tags: ['gagne', 'lesson-plan', 'sequencing', 'cognitive'],
  },
  {
    id: 'kirkpatrick',
    category: 'evaluation',
    year: '2016',
    authors: 'James D. Kirkpatrick & Wendy Kayser Kirkpatrick',
    title: {
      en: 'Kirkpatrick’s Four-Level Evaluation Model',
      fr: 'Modèle d’évaluation de Kirkpatrick (4 niveaux)',
      ar: 'نموذج كيركباتريك للتقويم (4 مستويات)',
    },
    summary: {
      en: 'Evaluates training and educational impact across four progressive levels: Reaction, Learning, Behavior (transfer), and Results.',
      fr: 'Évalue l’impact d’une formation sur quatre niveaux : Réaction, Apprentissage, Comportement (transfert) et Résultats.',
      ar: 'يقيّم أثر البرامج التعليمية والتدريبية عبر أربعة مستويات: ردّ الفعل، التعلّم، السلوك (نقل الأثر)، والنتائج.',
    },
    corePrinciples: {
      en: [
        'Do not rely solely on post-session satisfaction surveys (Level 1) to judge instructional quality.',
        'Pair knowledge/skill evidence (Level 2) with authentic application indicators (Level 3).',
        'Close the loop by translating evaluation findings into concrete course revisions.',
      ],
      fr: [
        'Ne pas se limiter à la satisfaction post-séance (Niveau 1) pour juger de la qualité.',
        'Croiser la maîtrise mesurée (Niveau 2) avec les indicateurs de transfert (Niveau 3).',
        'Fermer la boucle en traduisant les résultats en révisions concrètes.',
      ],
      ar: [
        'عدم الاكتفاء باستبيانات الرضا (المستوى 1) للحكم على جودة التدريس.',
        'الجمع بين قياس إتقان التعلّم (المستوى 2) ومؤشرات التطبيق العملي (المستوى 3).',
        'تحويل نتائج التقويم إلى إجراءات تحسين موثّقة ومحددة.',
      ],
    },
    whenToUse: {
      en: 'Use during post-delivery reviews, institutional QA reporting, and longitudinal programme improvement cycles.',
      fr: 'Utile lors des bilans post-formation, rapports qualité institutionnels et cycles d’amélioration continue.',
      ar: 'يُستخدم في مراجعات ما بعد التنفيذ وتقارير الجودة المؤسسية وخطط التحسين المستمر.',
    },
    wismuApplication: {
      en: 'Log Level 1–3 evidence in Feedback & Reflection Studio and track revision actions inside Learning Improvement Studio.',
      fr: 'Consignez vos observations dans le studio Retours et suivez vos actions dans le studio Amélioration.',
      ar: 'سجّل مؤشرات المستويات في استوديو التغذية الراجعة وتابع قرارات التعديل في استوديو التحسين.',
    },
    citation:
      'Kirkpatrick, J. D., & Kirkpatrick, W. K. (2016). Kirkpatrick’s four levels of training evaluation. ATD Press.',
    relatedStudios: ['feedback', 'improvement', 'quality'],
    tags: ['kirkpatrick', 'evaluation', 'impact', 'qa'],
  },
  {
    id: 'kolb',
    category: 'framework',
    year: '1984',
    authors: 'David A. Kolb',
    title: {
      en: 'Kolb’s Experiential Learning Cycle',
      fr: 'Cycle d’apprentissage expérientiel de Kolb',
      ar: 'دورة التعلّم التجريبي (كولب)',
    },
    summary: {
      en: 'Frames learning as an iterative cycle moving through Concrete Experience, Reflective Observation, Abstract Conceptualization, and Active Experimentation.',
      fr: 'Conçoit l’apprentissage comme un cycle itératif : expérience concrète, observation réflexive, conceptualisation abstraite et expérimentation active.',
      ar: 'يُصوّر التعلّم كدورة متكاملة: خبرة عملية، ملاحظة تأملية، بناء مفاهيم مجرّدة، وتجريب نشط في مواقف جديدة.',
    },
    corePrinciples: {
      en: [
        'Ensure hands-on tasks are always paired with structured debriefing and reflection.',
        'Connect observations back to underlying theory so insights generalize beyond one case.',
        'Prompt learners to test revised approaches in a subsequent practice round.',
      ],
      fr: [
        'Toujours accompagner les exercices pratiques d’un débriefing réflexif structuré.',
        'Relier les observations aux modèles théoriques pour favoriser la généralisation.',
        'Inviter les apprenants à tester leur nouvelle compréhension dans un second essai.',
      ],
      ar: [
        'ربط كل نشاط عملي بجلسة نقاش وتأمل موجّه لاستخلاص الدروس.',
        'وصل الملاحظات بالإطار النظري لتعميم الفهم خارج الحالة الواحدة.',
        'إتاحة فرصة للتجريب المتكرر لتطوير الأداء في جولة لاحقة.',
      ],
    },
    whenToUse: {
      en: 'Ideal for labs, clinical simulations, studio critiques, leadership coaching, and WISMU Presence practice cycles.',
      fr: 'Idéal pour les laboratoires, simulations, ateliers critiques et cycles de pratique WISMU Presence.',
      ar: 'مثالي للمختبرات والمحاكاة وورش النقد البنّاء ودورات التدريب في WISMU Presence.',
    },
    wismuApplication: {
      en: 'Use Activity Studio facilitation/debrief notes and Feedback Studio reflection fields to complete every cycle.',
      fr: 'Utilisez les notes de débriefing du studio Activités et les champs réflexifs du studio Retours.',
      ar: 'استثمر ملاحظات التيسير في استوديو الأنشطة وحقول التأمل في استوديو التغذية الراجعة.',
    },
    citation:
      'Kolb, D. A. (1984). Experiential learning: Experience as the source of learning and development. Prentice-Hall.',
    relatedStudios: ['methodology', 'activity', 'presence'],
    tags: ['kolb', 'experiential', 'reflection', 'debrief'],
  },
  {
    id: 'solo-taxonomy',
    category: 'taxonomy',
    year: '1982',
    authors: 'John B. Biggs & Kevin F. Collis',
    title: {
      en: 'SOLO Taxonomy',
      fr: 'Taxonomie SOLO',
      ar: 'تصنيف SOLO لمخرجات التعلّم',
    },
    summary: {
      en: 'Describes increasing structural complexity in learner responses across five stages: Prestructural, Unistructural, Multistructural, Relational, and Extended Abstract.',
      fr: 'Décrit la complexité structurelle croissante des productions d’apprenants : Pré-structurel, Unistructurel, Multistructurel, Relationnel et Abstrait étendu.',
      ar: 'يصف التدرّج في عمق وبنية استجابات المتعلّم عبر خمس مراحل: ما قبل البنيوي، أحادي البنية، متعدد البنية، علائقي، ومجرّد موسّع.',
    },
    corePrinciples: {
      en: [
        'Use SOLO levels to write rubric descriptors that clearly separate surface recall from integrated reasoning.',
        'Differentiate knowing many isolated facts (Multistructural) from connecting them coherently (Relational).',
        'Reserve Extended Abstract descriptors for transfer, critique, and original generalization.',
      ],
      fr: [
        'Utiliser les niveaux SOLO pour distinguer dans les grilles le rappel superficiel du raisonnement intégré.',
        'Séparer la juxtaposition de faits (Multistructurel) de leur mise en cohérence (Relationnel).',
        'Réserver le niveau Abstrait étendu au transfert, à la critique et à la généralisation.',
      ],
      ar: [
        'استخدام مستويات SOLO لصياغة معايير سلالم تقدير تميّز بين السرد السطحي والتحليل المترابط.',
        'الفصل بين ذكر حقائق متفرقة (متعدد البنية) وربطها منطقياً (علائقي).',
        'تخصيص مستوى المجرّد الموسّع للنقل والتقييم النقدي والتعميم الإبداعي.',
      ],
    },
    whenToUse: {
      en: 'Extremely effective for writing analytic grading rubrics, essay prompts, case study assessments, and project criteria.',
      fr: 'Très efficace pour élaborer des grilles d’évaluation analytiques, études de cas et critères de projet.',
      ar: 'فعّال للغاية عند صياغة سلالم التقدير التحليلية، ومهام دراسة الحالة، ومعايير المشاريع.',
    },
    wismuApplication: {
      en: 'Structure rubric descriptors in Assessment Studio so proficiency levels progress cleanly from unistructural to extended abstract.',
      fr: 'Structurez vos grilles du studio Évaluation pour faire progresser clairement chaque niveau de maîtrise.',
      ar: 'نظّم مستويات الإتقان في سلالم التقدير باستوديو التقييم بتدرّج منطقي واضح.',
    },
    citation:
      'Biggs, J. B., & Collis, K. F. (1982). Evaluating the quality of learning: The SOLO taxonomy. Academic Press.',
    relatedStudios: ['assessment', 'objectives', 'quality'],
    tags: ['solo', 'rubrics', 'complexity', 'grading'],
  },
];

export const KNOWLEDGE_TEMPLATES: KnowledgeTemplate[] = [
  {
    id: 'abcd-objective',
    category: 'objectives',
    title: {
      en: 'Measurable Learning Objective (ABCD Template)',
      fr: 'Objectif d’apprentissage mesurable (Modèle ABCD)',
      ar: 'قالب هدف تعلّم قابل للقياس (ABCD)',
    },
    description: {
      en: 'Structured formula combining Audience, Behavior (observable verb), Conditions, and Degree of mastery.',
      fr: 'Formule structurée combinant Public, Comportement observable, Conditions et Niveau de maîtrise.',
      ar: 'صيغة منهجية تجمع بين المتعلّم، والأداء القابل للملاحظة، والشروط، ومعيار الإتقان.',
    },
    relatedStudio: 'objectives',
    content: {
      en: `Condition (C): Given [scenario / dataset / tool / reference],
Audience (A): learners in [course/cohort] will be able to
Behavior (B): [observable Bloom action verb] [specific artifact, decision, or performance]
Degree (D): meeting [quantitative threshold or rubric standard, e.g. 4 of 5 criteria].

Example:
Given an anonymized clinical case summary (C), second-year nursing students (A) will be able to prioritize three evidence-based interventions with brief rationale (B) scoring at least Proficient on all four rubric criteria (D).`,
      fr: `Conditions (C) : À partir de [scénario / jeu de données / outil],
Public (A) : les apprenants de [cours/cohorte] seront capables de
Comportement (B) : [verbe d’action observable] [production, décision ou démonstration précise]
Degré (D) : en atteignant [seuil mesurable ou niveau attendu dans la grille].

Exemple :
À partir d’une étude de cas anonymisée (C), les étudiants de deuxième année (A) seront capables de prioriser trois interventions argumentées (B) en atteignant le niveau « Maîtrisé » sur les quatre critères de la grille (D).`,
      ar: `الشرط (C): بالاعتماد على [حالة عملية / بيانات / أداة مرجعية]،
المتعلّم (A): سيكون طلاب [المقرر/الفئة المستهدفة] قادرين على
الأداء (B): [فعل سلوكي قابل للقياس] [مخرج أو قرار أو مهمة محددة]
المعيار (D): وفق [مقياس كمي أو مستوى إتقان في سلم التقدير].

مثال:
بالاعتماد على ملف حالة تعليمية (C)، سيكون طلبة السنة الثانية (A) قادرين على ترتيب ثلاث تدخلات مقترحة مع تبرير موجز (B) بتحقيق مستوى «متقن» في جميع معايير سلم التقدير الأربعة (D).`,
    },
  },
  {
    id: 'lesson-plan-blueprint',
    category: 'planning',
    title: {
      en: '60-Minute Active Lesson Blueprint',
      fr: 'Plan de séance active (60 minutes)',
      ar: 'مخطط جلسة تعليمية نشطة (60 دقيقة)',
    },
    description: {
      en: 'Balanced session flow combining activation, brief direct instruction, coached practice, and exit check.',
      fr: 'Déroulé équilibré combinant activation, explication courte, pratique guidée et vérification finale.',
      ar: 'تسلسل متوازن يجمع بين التهيئة، والشرح المركّز، والتطبيق الموجّه، والتحقّق الختامي.',
    },
    relatedStudio: 'content',
    content: {
      en: `Session Title: [Insert title]
Target Objective(s): [LO-01, LO-02]

00–08 min | Hook & Prior Knowledge Activation
- Pose one diagnostic prompt or short real-world dilemma.
- Surface assumptions before defining new terms.

08–22 min | Focused Explanation & Worked Example
- Present 2–3 core principles clearly.
- Walk step-by-step through one concrete example.

22–45 min | Guided Practice / Collaborative Activity
- Learners apply the method in pairs or small groups.
- Instructor circulates to prompt reasoning and spot misconceptions.

45–55 min | Debrief & Key Takeaways
- Compare 2–3 learner approaches against the success criteria.
- Synthesize rules of thumb and common pitfalls.

55–60 min | Exit Check & Next Step
- Collect a 1-minute response, muddiest point, or mini-quiz.`,
      fr: `Titre de la séance : [À compléter]
Objectif(s) visé(s) : [LO-01, LO-02]

00–08 min | Accroche et activation des prérequis
- Poser une question diagnostique ou un dilemme concret.
- Identifier les représentations initiales avant de formaliser.

08–22 min | Explication ciblée et exemple résolu
- Présenter 2 à 3 principes clés.
- Détailler étape par étape un exemple concret.

22–45 min | Pratique guidée / activité collaborative
- Application en binômes ou petits groupes.
- Observation active et rétroaction ciblée.

45–55 min | Débriefing et points clés
- Comparer 2 ou 3 productions aux critères de réussite.
- Formuler la synthèse et les erreurs fréquentes à éviter.

55–60 min | Vérification de sortie
- Question rapide, point flou ou mini-quiz (1 minute).`,
      ar: `عنوان الجلسة: [أدخل العنوان]
المخرج المستهدف: [LO-01, LO-02]

00–08 د | التهيئة واستدعاء المعرفة السابقة
- طرح سؤال تشخيصي أو موقف واقعي موجز.
- رصد الافتراضات المسبقة قبل تقديم المصطلحات الجديدة.

08–22 د | الشرح المركّز والمثال المحلول
- عرض 2–3 مبادئ أساسية بوضوح.
- تحليل مثال تطبيقي واحد خطوةً بخطوة.

22–45 د | التطبيق الموجّه / النشاط الجماعي
- يعمل المتعلّمون في أزواج أو مجموعات صغيرة.
- يتابع الميسّر التقدّم ويقدّم تغذية راجعة بنّاءة.

45–55 د | النقاش الختامي والخلاصات
- مقارنة حلول مختارة وفق معايير النجاح.
- تلخيص القواعد الأساسية والأخطاء الشائعة.

55–60 د | تقييم الخروج السريع
- سؤال موجز أو تدوين النقطة الأقل وضوحاً قبل المغادرة.`,
    },
  },
  {
    id: 'alignment-matrix',
    category: 'assessment',
    title: {
      en: 'Constructive Alignment Matrix',
      fr: 'Matrice d’alignement constructiviste',
      ar: 'مصفوفة المواءمة البنّاءة',
    },
    description: {
      en: 'Quick table linking each learning objective to content, practice activity, and assessment weight.',
      fr: 'Tableau synthétique reliant chaque objectif au contenu, à l’activité et au poids d’évaluation.',
      ar: 'جدول موجز يربط كل هدف تعليمي بالمحتوى والنشاط التدريبي والتقييم والوزن النسبي.',
    },
    relatedStudio: 'assessment',
    content: {
      en: `| Objective ID | Action Verb & Statement | Content Section | Practice Activity | Assessment & Timing | Weight % |
|--------------|-------------------------|-----------------|-------------------|---------------------|----------|
| LO-01 | [Verb + performance] | [Sec 1] | [Act 1] | [Diagnostic/Formative] | 0% |
| LO-02 | [Verb + performance] | [Sec 2] | [Act 2] | [Formative critique] | 30% |
| LO-03 | [Verb + performance] | [Sec 3] | [Act 3] | [Summative project] | 70% |

Quality check:
[ ] Total summative/graded weight equals 100%.
[ ] Every objective has at least one aligned activity and assessment.`,
      fr: `| Code | Verbe et énoncé | Section contenu | Activité pratique | Évaluation et moment | Poids % |
|------|-----------------|-----------------|-------------------|----------------------|---------|
| LO-01 | [Verbe + performance] | [Sec 1] | [Act 1] | [Diagnostique/Formative] | 0% |
| LO-02 | [Verbe + performance] | [Sec 2] | [Act 2] | [Critique formative] | 30% |
| LO-03 | [Verbe + performance] | [Sec 3] | [Act 3] | [Projet sommatif] | 70% |

Contrôle qualité :
[ ] La somme des pondérations notées égale 100 %.
[ ] Chaque objectif possède au moins une activité et une évaluation.`,
      ar: `| الرمز | الفعل وصياغة الهدف | قسم المحتوى | النشاط التطبيقي | أداة التقييم والتوقيت | الوزن % |
|-------|-------------------|-------------|-----------------|----------------------|---------|
| LO-01 | [فعل + أداء] | [قسم 1] | [نشاط 1] | [تشخيصي/تكويني] | 0% |
| LO-02 | [فعل + أداء] | [قسم 2] | [نشاط 2] | [مراجعة تكوينية] | 30% |
| LO-03 | [فعل + أداء] | [قسم 3] | [نشاط 3] | [مشروع ختامي] | 70% |

فحص الجودة:
[ ] إجمالي الأوزان المعتمدة يساوي 100%.
[ ] كل هدف مرتبط بنشاط وتقييم واحد على الأقل.`,
    },
  },
  {
    id: 'analytic-rubric-scaffold',
    category: 'assessment',
    title: {
      en: '4-Level Analytic Rubric Scaffold',
      fr: 'Canevas de grille analytique (4 niveaux)',
      ar: 'قالب سلم تقدير تحليلي (4 مستويات)',
    },
    description: {
      en: 'Observable proficiency scale ready to customize for essays, case critiques, presentations, or projects.',
      fr: 'Échelle de maîtrise observable prête à adapter pour dossiers, cas pratiques ou présentations.',
      ar: 'مقياس إتقان وصفي جاهز للتخصيص للأبحاث أو دراسات الحالة أو العروض والمشاريع.',
    },
    relatedStudio: 'assessment',
    content: {
      en: `Rubric Title: [Insert assessment title]
Levels: Beginning (1) | Developing (2) | Proficient (3) | Exemplary (4)

Criterion 1: Conceptual Accuracy (30%)
- Beginning: Key concepts missing or inaccurate.
- Developing: Core concepts named with partial accuracy.
- Proficient: Concepts applied accurately and clearly.
- Exemplary: Concepts synthesized accurately with nuanced edge cases.

Criterion 2: Evidence & Analysis (40%)
- Beginning: Assertions lack supporting evidence.
- Developing: Limited evidence cited without clear linkage.
- Proficient: Relevant evidence analyzed coherently.
- Exemplary: Compelling evidence integrated critically to defend conclusions.

Criterion 3: Structure & Communication (30%)
- Beginning: Disorganized; difficult to follow.
- Developing: Basic structure with occasional gaps.
- Proficient: Logical organization and clear academic register.
- Exemplary: Crisp, audience-ready synthesis and precision.`,
      fr: `Titre de la grille : [À compléter]
Niveaux : Initial (1) | En développement (2) | Maîtrisé (3) | Exemplaire (4)

Critère 1 : Exactitude conceptuelle (30 %)
- Initial : Concepts absents ou erronés.
- En développement : Concepts cités avec une précision partielle.
- Maîtrisé : Concepts appliqués de façon exacte et claire.
- Exemplaire : Synthèse nuancée et maîtrise des cas limites.

Critère 2 : Preuves et analyse (40 %)
- Initial : Affirmations non étayées.
- En développement : Preuves limitées, liens peu explicites.
- Maîtrisé : Preuves pertinentes analysées avec cohérence.
- Exemplaire : Intégration critique et argumentation convaincante.

Critère 3 : Structure et communication (30 %)
- Initial : Organisation confuse.
- En développement : Structure de base perfectible.
- Maîtrisé : Progression logique et registre professionnel.
- Exemplaire : Synthèse limpide, précise et adaptée au public.`,
      ar: `عنوان سلم التقدير: [أدخل اسم التقييم]
المستويات: مبتدئ (1) | نامٍ (2) | متقن (3) | متميز (4)

المعيار 1: الدقة المفاهيمية (30%)
- مبتدئ: المفاهيم الأساسية غائبة أو غير دقيقة.
- نامٍ: ذكر المفاهيم بدقة جزئية دون ربط واضح.
- متقن: توظيف دقيق وواضح للمفاهيم الأساسية.
- متميز: دمج عميق ومتوازن مع معالجة الحالات الدقيقة.

المعيار 2: الأدلة والتحليل (40%)
- مبتدئ: ادعاءات دون أدلة داعمة.
- نامٍ: أدلة محدودة وربط تحليلي ضعيف.
- متقن: توظيف أدلة ملائمة وتحليل مترابط.
- متميز: دمج نقدي مقنع للأدلة يدعم الاستنتاجات.

المعيار 3: التنظيم والتواصل (30%)
- مبتدئ: عرض غير منظّم يصعب تتبعه.
- نامٍ: هيكل أساسي مع بعض الفجوات في التسلسل.
- متقن: تسلسل منطقي ولغة أكاديمية واضحة.
- متميز: صياغة دقيقة وموجزة وجاهزة للجمهور المستهدف.`,
    },
  },
  {
    id: 'udl-preflight-checklist',
    category: 'quality',
    title: {
      en: 'UDL & Accessibility Pre-Flight Checklist',
      fr: 'Liste de contrôle CUA et accessibilité',
      ar: 'قائمة فحص الشمولية وإتاحة المحتوى (UDL)',
    },
    description: {
      en: 'Verify readability, multilingual clarity, structure, and barrier reduction before publishing a course.',
      fr: 'Vérifiez lisibilité, clarté multilingue, structure et réduction des obstacles avant publication.',
      ar: 'تحقق من الوضوح القرائي واللغوي والهيكلة وإزالة العوائق قبل اعتماد المقرر.',
    },
    relatedStudio: 'quality',
    content: {
      en: `Before releasing this module/resource, verify:
[ ] Clear headings, concise paragraphs, and descriptive bullet lists.
[ ] Technical terms defined on first use (especially for multilingual cohorts).
[ ] Worked examples complement abstract definitions or formulas.
[ ] Learners understand how the task connects to stated objectives and grading criteria.
[ ] Instructions avoid unnecessary idioms and specify time expectations and deliverable format.
[ ] Formative feedback opportunity occurs before high-stakes summative grading.
[ ] Alternative formats or reasonable timing flexibility documented for diverse learner needs.`,
      fr: `Avant de publier ce module ou ce support, vérifiez :
[ ] Titres hiérarchisés, paragraphes concis et listes lisibles.
[ ] Termes techniques définis à la première occurrence.
[ ] Exemples résolus associés aux concepts abstraits ou formules.
[ ] Lien explicite entre tâche, objectifs et critères d’évaluation.
[ ] Consignes précisant durée estimée et format de livrable attendu.
[ ] Rétroaction formative prévue avant toute évaluation certificative.
[ ] Modalités d’adaptation documentées pour les besoins particuliers.`,
      ar: `قبل نشر هذه الوحدة أو المورد، تحقّق من الآتي:
[ ] عناوين واضحة وفقرات موجزة وقوائم نقطية سهلة القراءة.
[ ] تعريف المصطلحات التقنية عند أول استخدام لها.
[ ] دعم المفاهيم المجردة بأمثلة تطبيقية محلولة.
[ ] وضوح ارتباط المهمة بأهداف التعلّم ومعايير التقييم.
[ ] تحديد الزمن المتوقع وصيغة المخرج المطلوب بوضوح في التعليمات.
[ ] توفير تغذية راجعة تكوينية قبل التقييم الختامي.
[ ] توثيق خيارات التكييف المناسبة لمختلف احتياجات المتعلّمين.`,
    },
  },
  {
    id: 'post-session-reflection',
    category: 'reflection',
    title: {
      en: 'Post-Session Reflection Protocol (What / So What / Now What)',
      fr: 'Protocole de réflexion post-séance',
      ar: 'بروتوكول التأمل بعد الجلسة (ماذا / لماذا / الخطوة القادمة)',
    },
    description: {
      en: 'Fast 5-minute educator reflection routine that turns classroom evidence into concrete revisions.',
      fr: 'Routine de 5 minutes transformant les observations de séance en améliorations concrètes.',
      ar: 'روتين تأمل سريع في 5 دقائق يحوّل ملاحظات الجلسة إلى قرارات تحسين عملية.',
    },
    relatedStudio: 'feedback',
    content: {
      en: `1. WHAT happened? (Observable facts only)
- Where did learners engage deeply or pause with confusion?
- Did pacing match the planned duration?

2. SO WHAT does it mean? (Interpretation & root cause)
- Which prerequisite concept or instruction step created friction?
- How did evidence align with the session objective?

3. NOW WHAT will change? (Concrete revision action)
- Keep: [One element that worked well]
- Revise: [One specific change for the next run + target studio]
- Check: [How you will verify the improvement worked]`,
      fr: `1. QUOI ? (Faits observables uniquement)
- À quels moments l’engagement a-t-il été fort ou confus ?
- Le rythme prévu a-t-il été respecté ?

2. ET ALORS ? (Analyse et cause probable)
- Quel prérequis ou quelle consigne a freiné la progression ?
- Les preuves observées correspondent-elles à l’objectif ?

3. ET MAINTENANT ? (Action concrète)
- Conserver : [Un point fort à garder]
- Réviser : [Une modification précise + studio concerné]
- Vérifier : [Indicateur de réussite à la prochaine session]`,
      ar: `1. ماذا حدث؟ (وقائع قابلة للملاحظة فقط)
- أين ظهر تفاعل قوي وأين ظهر تردّد أو لبس؟
- هل توافق الوقت الفعلي مع المخطط له؟

2. ماذا يعني ذلك؟ (التفسير والسبب الجذري)
- أي متطلب سابق أو خطوة شرح سبّبت صعوبة؟
- ما مدى تحقق الهدف التعليمي من خلال الأدلة؟

3. ما الخطوة القادمة؟ (قرار تحسين محدد)
- الإبقاء على: [ممارسة ناجحة]
- التعديل: [تغيير محدد والاستوديو المعني]
- التحقق: [كيف سنقيس نجاح التعديل في المرة القادمة]`,
    },
  },
];
