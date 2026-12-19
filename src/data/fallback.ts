import type {
  Education,
  Experience,
  Profile,
  Project,
  SiteSettings,
  Skill,
  SocialLink,
  Stat,
} from "./types";

/**
 * Fallback content — used only when the database has no rows yet (or is unreachable).
 * It is also the single source of the initial database seed (supabase/seed.sql is
 * generated from this file) and of the dashboard's "Import default content" button.
 * Edit it here — or, better, from the admin dashboard — to change name, email, links...
 *
 * Every text exists in English (base column), French (`_fr`) and Arabic (`_ar`).
 */

export const PLACEHOLDER = {
  email: "[YOUR EMAIL]",
  github: "[YOUR GITHUB]",
  linkedin: "[YOUR LINKEDIN]",
  whatsapp: "[YOUR WHATSAPP]",
};

export const fallbackProfile: Profile = {
  id: "fallback",
  full_name: "Mohamed Dah Agove",
  full_name_fr: "Mohamed Dah Agove",
  full_name_ar: "Mohamed Dah Agove",
  headline: "Banque & Assurance Student · Software Developer",
  headline_fr: "Étudiant en Banque et Assurance · Développeur de logiciels",
  headline_ar: "طالب بنوك وتأمين · مطوّر برمجيات",
  bio: "Third-year Banque et Assurance student at ISCAE and Software Developer passionate about building useful digital solutions, web applications and management systems.",
  bio_fr:
    "Étudiant en troisième année de Banque et Assurance à l'ISCAE et développeur de logiciels, passionné par la création de solutions numériques utiles, d'applications web et de systèmes de gestion.",
  bio_ar:
    "طالب في السنة الثالثة تخصص البنوك والتأمين بالمعهد العالي للمحاسبة وإدارة المؤسسات (ISCAE)، ومطوّر برمجيات شغوف ببناء حلول رقمية مفيدة وتطبيقات ويب وأنظمة إدارة.",
  profile_image: null,
  email: PLACEHOLDER.email,
  phone: null,
  location: "Nouakchott, Mauritania",
  location_fr: "Nouakchott, Mauritanie",
  location_ar: "نواكشوط، موريتانيا",
  github_url: PLACEHOLDER.github,
  linkedin_url: PLACEHOLDER.linkedin,
  whatsapp_url: PLACEHOLDER.whatsapp,
};

export const fallbackSiteSettings: Omit<SiteSettings, "id"> = {
  site_title: "Mohamed Dah Agove (MDA) | Banque & Assurance Student & Software Developer",
  site_title_fr: "Mohamed Dah Agove (MDA) | Étudiant en Banque et Assurance & Développeur de logiciels",
  site_title_ar: "Mohamed Dah Agove (MDA) | طالب بنوك وتأمين ومطوّر برمجيات",
  site_description:
    "Mohamed Dah Agove (MDA) – Third-year Banque et Assurance student at ISCAE and Software Developer building digital solutions in finance, education and enterprise management in Mauritania.",
  site_description_fr:
    "Mohamed Dah Agove (MDA) – Étudiant en troisième année de Banque et Assurance à l'ISCAE et développeur de logiciels, créant des solutions numériques pour la finance, l'éducation et la gestion d'entreprise en Mauritanie.",
  site_description_ar:
    "Mohamed Dah Agove (MDA) – طالب في السنة الثالثة بنوك وتأمين في ISCAE ومطوّر برمجيات يبني حلولاً رقمية في المالية والتعليم وإدارة المؤسسات في موريتانيا.",
  keywords:
    "MDA, MDA Mohamed Dah Agove, Mohamed Dah Agove, MDA Mauritania, MDA portfolio, Mauritania, ISCAE, Banque et Assurance, software developer, web developer, React, TypeScript, Supabase, Nouakchott, banking, finance",
  keywords_fr:
    "MDA, MDA Mohamed Dah Agove, Mohamed Dah Agove, MDA Mauritanie, portfolio MDA, Mauritanie, ISCAE, Banque et Assurance, développeur de logiciels, développeur web, React, TypeScript, Supabase, Nouakchott, banque, finance",
  keywords_ar:
    "MDA, MDA Mohamed Dah Agove, Mohamed Dah Agove, MDA موريتانيا, موقع MDA, موريتانيا, ISCAE, البنوك والتأمين, مطور برمجيات, مطور ويب, React, TypeScript, Supabase, نواكشوط, المصارف, المالية",
  site_url: "https://mohameddahagove.vercel.app",
  og_image_url: null,
  primary_color: null,
  accent_color: null,
  favicon_url: null,
};

export const fallbackEducation: Education[] = [
  {
    id: "e1",
    institution:
      "Institut Supérieur de Comptabilité et d'Administration des Entreprises (ISCAE)",
    institution_fr:
      "Institut Supérieur de Comptabilité et d'Administration des Entreprises (ISCAE)",
    institution_ar: "المعهد العالي للمحاسبة وإدارة المؤسسات (ISCAE)",
    degree: "Licence / Bachelor",
    degree_fr: "Licence",
    degree_ar: "ليسانس / بكالوريوس",
    field: "Banque et Assurance",
    field_fr: "Banque et Assurance",
    field_ar: "البنوك والتأمين",
    level: "Third Year",
    level_fr: "Troisième année",
    level_ar: "السنة الثالثة",
    description: "Third Year Student.",
    description_fr: "Étudiant en troisième année.",
    description_ar: "طالب في السنة الثالثة.",
    start_year: 2023,
    end_year: null,
    current: true,
    location: "Mauritania",
    location_fr: "Mauritanie",
    location_ar: "موريتانيا",
    sort_order: 1,
  },
];

export const fallbackExperience: Experience[] = [
  {
    id: "x1",
    organization: "Banque Centrale de Mauritanie",
    organization_fr: "Banque Centrale de Mauritanie",
    organization_ar: "البنك المركزي الموريتاني",
    position: "Intern",
    position_fr: "Stagiaire",
    position_ar: "متدرب",
    department:
      "Direction Générale de la Supervision Bancaire et de la Stabilité Financière",
    department_fr:
      "Direction Générale de la Supervision Bancaire et de la Stabilité Financière",
    department_ar: "المديرية العامة للرقابة المصرفية والاستقرار المالي",
    description:
      "Internship within the Directorate in charge of banking supervision and financial stability, directly connected to the Banque et Assurance curriculum: banking regulation, supervision of financial institutions and financial stability.",
    description_fr:
      "Stage au sein de la Direction chargée de la supervision bancaire et de la stabilité financière, directement lié au cursus Banque et Assurance : réglementation bancaire, supervision des établissements financiers et stabilité financière.",
    description_ar:
      "تدريب داخل المديرية المكلفة بالرقابة المصرفية والاستقرار المالي، وهو مرتبط مباشرة بمسار البنوك والتأمين: التنظيم المصرفي، والرقابة على المؤسسات المالية، والاستقرار المالي.",
    start_date: "2026-01-01",
    end_date: null,
    current: false,
    location: "Nouakchott, Mauritania",
    location_fr: "Nouakchott, Mauritanie",
    location_ar: "نواكشوط، موريتانيا",
    sort_order: 1,
  },
];

const skill = (
  category: [string, string, string],
  name: [string, string, string],
  sort_order: number,
): Skill => ({
  id: `${category[0]}-${name[0]}`,
  category: category[0],
  category_fr: category[1],
  category_ar: category[2],
  name: name[0],
  name_fr: name[1],
  name_ar: name[2],
  level: null,
  icon: null,
  sort_order,
});

/** Same name in the three languages (technology names, brands...). */
const same = (n: string): [string, string, string] => [n, n, n];

const BANKING: [string, string, string] = ["Banking & Finance", "Banque & Finance", "المصارف والمالية"];
const DEV: [string, string, string] = ["Development", "Développement", "التطوير"];
const DATA: [string, string, string] = [
  "Database & Backend",
  "Base de données & Backend",
  "قواعد البيانات والواجهة الخلفية",
];
const TOOLS: [string, string, string] = ["Tools", "Outils", "الأدوات"];

export const SKILL_CATEGORIES = [
  "Banking & Finance",
  "Development",
  "Database & Backend",
  "Tools",
] as const;

export const fallbackSkills: Skill[] = [
  skill(BANKING, ["Banking", "Banque", "الخدمات المصرفية"], 1),
  skill(BANKING, ["Insurance", "Assurance", "التأمين"], 2),
  skill(BANKING, ["Financial Analysis", "Analyse financière", "التحليل المالي"], 3),
  skill(BANKING, ["Banking Supervision", "Supervision bancaire", "الرقابة المصرفية"], 4),
  skill(BANKING, ["Financial Stability", "Stabilité financière", "الاستقرار المالي"], 5),
  skill(BANKING, ["Accounting", "Comptabilité", "المحاسبة"], 6),
  skill(BANKING, ["Risk Awareness", "Sensibilisation aux risques", "الوعي بالمخاطر"], 7),
  skill(DEV, same("HTML"), 8),
  skill(DEV, same("CSS"), 9),
  skill(DEV, same("JavaScript"), 10),
  skill(DEV, same("TypeScript"), 11),
  skill(DEV, same("React"), 12),
  skill(DEV, same("Next.js"), 13),
  skill(DEV, same("Node.js"), 14),
  skill(DEV, same("REST APIs"), 15),
  skill(DATA, same("Supabase"), 16),
  skill(DATA, same("PostgreSQL"), 17),
  skill(DATA, same("MySQL"), 18),
  skill(DATA, ["Authentication", "Authentification", "المصادقة"], 19),
  skill(DATA, ["Database Design", "Conception de bases de données", "تصميم قواعد البيانات"], 20),
  skill(TOOLS, same("Git"), 21),
  skill(TOOLS, same("GitHub"), 22),
  skill(TOOLS, same("Vercel"), 23),
  skill(TOOLS, same("Cloudinary"), 24),
  skill(TOOLS, same("VS Code"), 25),
];

export const PROJECT_CATEGORIES = [
  "Web Development",
  "Education",
  "Management",
  "Finance",
  "Student Projects",
] as const;

export const fallbackProjects: Project[] = [
  {
    id: "p3",
    title: "Teyssir ERP",
    title_fr: "Teyssir ERP",
    title_ar: "Teyssir ERP",
    slug: "teyssir-erp",
    short_description: "Enterprise Resource Planning Platform.",
    short_description_fr: "Plateforme de planification des ressources d'entreprise (ERP).",
    short_description_ar: "منصة تخطيط موارد المؤسسات (ERP).",
    full_description:
      "An ERP platform designed to help organisations manage their operations and information in a structured, modern and digital way.",
    full_description_fr:
      "Une plateforme ERP conçue pour aider les organisations à gérer leurs opérations et leurs informations de manière structurée, moderne et numérique.",
    full_description_ar:
      "منصة ERP مصمّمة لمساعدة المؤسسات على إدارة عملياتها ومعلوماتها بطريقة منظّمة وحديثة ورقمية.",
    category: "Management",
    category_fr: "Gestion",
    category_ar: "الإدارة",
    image_url: null,
    live_url: "https://teyssir-erp.vercel.app",
    github_url: null,
    technologies: ["React", "TypeScript", "Supabase"],
    featured: true,
    sort_order: 1,
  },
  {
    id: "p1",
    title: "UNEM ISCAE",
    title_fr: "UNEM ISCAE",
    title_ar: "UNEM ISCAE",
    slug: "unem-iscae",
    short_description: "Platform of the National Union of Mauritanian Students – ISCAE.",
    short_description_fr:
      "Plateforme de l'Union Nationale des Étudiants de Mauritanie – ISCAE.",
    short_description_ar: "منصة الاتحاد الوطني لطلبة موريتانيا – ISCAE.",
    full_description:
      "A digital platform for the National Union of Mauritanian Students at ISCAE, making information, services and communication with students easier to access.",
    full_description_fr:
      "Une plateforme numérique pour l'Union Nationale des Étudiants de Mauritanie à l'ISCAE, facilitant l'accès à l'information, aux services et à la communication avec les étudiants.",
    full_description_ar:
      "منصة رقمية للاتحاد الوطني لطلبة موريتانيا في ISCAE، تسهّل الوصول إلى المعلومات والخدمات والتواصل مع الطلبة.",
    category: "Education",
    category_fr: "Éducation",
    category_ar: "التعليم",
    image_url: null,
    live_url: "https://unem-iscae.vercel.app/",
    github_url: null,
    technologies: ["Next.js", "Supabase"],
    featured: false,
    sort_order: 2,
  },
  {
    id: "p2",
    title: "Revision BA & FC",
    title_fr: "Revision BA & FC",
    title_ar: "Revision BA & FC",
    slug: "revision-ba-fc",
    short_description: "Revision platform for BA & FC students.",
    short_description_fr: "Plateforme de révision pour les étudiants BA & FC.",
    short_description_ar: "منصة مراجعة لطلبة BA و FC.",
    full_description:
      "A revision platform for BA and FC students, providing a digital environment that helps students organise and review their courses.",
    full_description_fr:
      "Une plateforme de révision pour les étudiants BA et FC, offrant un environnement numérique qui les aide à organiser et à réviser leurs cours.",
    full_description_ar:
      "منصة مراجعة لطلبة BA و FC، توفّر بيئة رقمية تساعدهم على تنظيم دروسهم ومراجعتها.",
    category: "Student Projects",
    category_fr: "Projets étudiants",
    category_ar: "مشاريع طلابية",
    image_url: null,
    live_url: "https://revision-ba-fc.vercel.app/",
    github_url: null,
    technologies: ["React", "Supabase"],
    featured: false,
    sort_order: 3,
  },
  {
    id: "p4",
    title: "ResultatRIM",
    title_fr: "ResultatRIM",
    title_ar: "ResultatRIM",
    slug: "resultatrim",
    short_description: "National Competition Results Platform.",
    short_description_fr: "Plateforme des résultats des concours nationaux.",
    short_description_ar: "منصة نتائج المسابقات الوطنية.",
    full_description:
      "A digital platform presenting the results of national competitions in Mauritania in a clear and organised way.",
    full_description_fr:
      "Une plateforme numérique présentant les résultats des concours nationaux en Mauritanie de manière claire et organisée.",
    full_description_ar:
      "منصة رقمية تعرض نتائج المسابقات الوطنية في موريتانيا بطريقة واضحة ومنظّمة.",
    category: "Education",
    category_fr: "Éducation",
    category_ar: "التعليم",
    image_url: null,
    live_url: "https://resultatrim.vercel.app",
    github_url: null,
    technologies: ["React", "PostgreSQL"],
    featured: false,
    sort_order: 4,
  },
  {
    id: "p5",
    title: "ISCAE Promo 18",
    title_fr: "ISCAE Promo 18",
    title_ar: "ISCAE Promo 18",
    slug: "iscae-promo-18",
    short_description: "Graduation ceremony management platform.",
    short_description_fr: "Plateforme de gestion de la cérémonie de graduation.",
    short_description_ar: "منصة إدارة حفل التخرج.",
    full_description:
      "A digital platform to manage and present information about the graduation of the 18th promotion of ISCAE.",
    full_description_fr:
      "Une plateforme numérique pour gérer et présenter les informations relatives à la remise des diplômes de la 18e promotion de l'ISCAE.",
    full_description_ar:
      "منصة رقمية لإدارة وعرض المعلومات المتعلقة بتخرّج الدفعة الثامنة عشرة من ISCAE.",
    category: "Student Projects",
    category_fr: "Projets étudiants",
    category_ar: "مشاريع طلابية",
    image_url: null,
    live_url: "https://iscae-promo-18.vercel.app/",
    github_url: null,
    technologies: ["Next.js", "Supabase"],
    featured: false,
    sort_order: 5,
  },
];

export const fallbackSocialLinks: SocialLink[] = [
  { id: "s1", platform: "GitHub", platform_fr: "GitHub", platform_ar: "GitHub", url: PLACEHOLDER.github, icon: "github", enabled: true, sort_order: 1 },
  { id: "s2", platform: "LinkedIn", platform_fr: "LinkedIn", platform_ar: "LinkedIn", url: PLACEHOLDER.linkedin, icon: "linkedin", enabled: true, sort_order: 2 },
  { id: "s3", platform: "Email", platform_fr: "E-mail", platform_ar: "البريد الإلكتروني", url: `mailto:${PLACEHOLDER.email}`, icon: "mail", enabled: true, sort_order: 3 },
];

/** Editable statistics shown in the Stats strip. */
export const STATS = [
  { value: "5+", key: "stats.projects" },
  { value: "1", key: "stats.internship" },
  { value: "1", key: "stats.journey" },
  { value: "∞", key: "stats.solutions" },
] as const;

/** Default stats rows — used only until the `stats` table has rows. */
export const fallbackStats: Stat[] = [
  { id: "st1", value: "5+", label: "Projects", label_fr: "Projets", label_ar: "مشاريع", sort_order: 1 },
  { id: "st2", value: "1", label: "Internship", label_fr: "Stage", label_ar: "تدريب", sort_order: 2 },
  {
    id: "st3",
    value: "1",
    label: "Academic Journey",
    label_fr: "Parcours académique",
    label_ar: "مسار أكاديمي",
    sort_order: 3,
  },
  {
    id: "st4",
    value: "∞",
    label: "Digital Solutions",
    label_fr: "Solutions numériques",
    label_ar: "حلول رقمية",
    sort_order: 4,
  },
];
