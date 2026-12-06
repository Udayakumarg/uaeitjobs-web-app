import type { Emirate, JobCategory } from '../types'

export interface SeoHub {
  slug: string
  label: string
  title: string
  h1: string
  description: string
  intro: string
  emirate?: Emirate
  category?: JobCategory
  remoteOnly?: boolean
  relatedSlugs: string[]
}

/**
 * Canonical registry of programmatic UAE IT job landing pages.
 * Keep in sync with backend {@code SeoHubCatalog.java} and {@code sitemap.xml}.
 */
export const SEO_HUBS: readonly SeoHub[] = [
  {
    slug: 'dubai',
    label: 'Dubai',
    title: 'IT & Tech Jobs in Dubai',
    h1: 'IT & Software Engineering Jobs in Dubai',
    description: 'Browse verified IT, software engineering, DevOps, cloud, data, and cybersecurity jobs in Dubai across top employers and job boards.',
    intro: 'Explore active technology roles across Dubai (DIFC, Internet City, Business Bay, and hybrid/remote UAE teams), refreshed continuously from employers and leading job boards.',
    emirate: 'dubai',
    relatedSlugs: ['backend-dubai', 'devops-dubai', 'data-ml-dubai', 'security-dubai', 'abu-dhabi', 'remote-uae'],
  },
  {
    slug: 'abu-dhabi',
    label: 'Abu Dhabi',
    title: 'IT & Tech Jobs in Abu Dhabi',
    h1: 'IT & Technology Jobs in Abu Dhabi',
    description: 'Find software, cloud, AI, cybersecurity, and enterprise IT jobs in Abu Dhabi including Masdar City, ADGM, and Yas Island employers.',
    intro: 'Browse active technology, cloud, cybersecurity, and data engineering openings in Abu Dhabi across enterprise, fintech, government-tech, and product teams.',
    emirate: 'abu_dhabi',
    relatedSlugs: ['backend-abu-dhabi', 'devops-abu-dhabi', 'data-ml-abu-dhabi', 'security-abu-dhabi', 'dubai', 'remote-uae'],
  },
  {
    slug: 'sharjah',
    label: 'Sharjah',
    title: 'IT & Tech Jobs in Sharjah',
    h1: 'IT & Software Jobs in Sharjah',
    description: 'Discover software development, IT support, networking, and tech jobs in Sharjah and the Northern Emirates.',
    intro: 'Active IT, software engineering, systems administration, and digital product roles based in Sharjah.',
    emirate: 'sharjah',
    relatedSlugs: ['dubai', 'ajman', 'remote-uae', 'backend', 'it-support'],
  },
  {
    slug: 'ajman',
    label: 'Ajman',
    title: 'IT & Tech Jobs in Ajman',
    h1: 'IT & Technology Jobs in Ajman',
    description: 'Latest IT, web development, systems, and technology roles in Ajman, UAE.',
    intro: 'Browse active IT and software roles located in Ajman and nearby Northern Emirates.',
    emirate: 'ajman',
    relatedSlugs: ['sharjah', 'dubai', 'remote-uae', 'it-support'],
  },
  {
    slug: 'ras-al-khaimah',
    label: 'Ras Al Khaimah',
    title: 'IT & Tech Jobs in Ras Al Khaimah',
    h1: 'IT & Technology Jobs in Ras Al Khaimah',
    description: 'Explore IT infrastructure, software engineering, and technology jobs in Ras Al Khaimah (RAK), UAE.',
    intro: 'Active IT, enterprise systems, and software opportunities in Ras Al Khaimah.',
    emirate: 'ras_al_khaimah',
    relatedSlugs: ['dubai', 'sharjah', 'remote-uae', 'it-support'],
  },
  {
    slug: 'fujairah',
    label: 'Fujairah',
    title: 'IT & Tech Jobs in Fujairah',
    h1: 'IT & Technology Jobs in Fujairah',
    description: 'Find IT, infrastructure, and software roles in Fujairah, UAE.',
    intro: 'Active technology and IT operations opportunities based in Fujairah.',
    emirate: 'fujairah',
    relatedSlugs: ['dubai', 'sharjah', 'remote-uae'],
  },
  {
    slug: 'umm-al-quwain',
    label: 'Umm Al Quwain',
    title: 'IT & Tech Jobs in Umm Al Quwain',
    h1: 'IT & Technology Jobs in Umm Al Quwain',
    description: 'Browse IT and technology jobs in Umm Al Quwain, UAE.',
    intro: 'Active IT and technology roles based in Umm Al Quwain.',
    emirate: 'umm_al_quwain',
    relatedSlugs: ['sharjah', 'ajman', 'dubai', 'remote-uae'],
  },
  {
    slug: 'remote-uae',
    label: 'Remote UAE',
    title: 'Remote IT & Tech Jobs in UAE',
    h1: 'Remote IT & Software Jobs (UAE-Friendly)',
    description: 'Browse remote software engineering, DevOps, data, QA, and product roles open to UAE residents and remote-UAE teams.',
    intro: 'Curated remote and hybrid-remote tech roles tagged UAE-friendly, covering software, cloud, data, security, and product teams.',
    remoteOnly: true,
    relatedSlugs: ['dubai', 'abu-dhabi', 'backend', 'devops', 'fullstack'],
  },
  {
    slug: 'backend',
    label: 'Backend Engineering',
    title: 'Backend Developer Jobs in UAE',
    h1: 'Backend Developer & API Engineering Jobs in UAE',
    description: 'Find Java, Node.js, Python, Go, and .NET backend engineering jobs in Dubai, Abu Dhabi, and remote-UAE.',
    intro: 'Explore active backend engineering roles across the UAE covering Java/Spring, Node.js, Python, Go, microservices, and distributed systems.',
    category: 'backend',
    relatedSlugs: ['backend-dubai', 'backend-abu-dhabi', 'fullstack', 'devops', 'dubai'],
  },
  {
    slug: 'frontend',
    label: 'Frontend Engineering',
    title: 'Frontend Developer Jobs in UAE',
    h1: 'Frontend & UI Engineering Jobs in UAE',
    description: 'Browse React, TypeScript, Angular, Next.js, and frontend engineering jobs across Dubai, Abu Dhabi, and UAE.',
    intro: 'Active frontend and UI engineering openings across UAE product companies, consultancies, and digital teams.',
    category: 'frontend',
    relatedSlugs: ['frontend-dubai', 'fullstack', 'product-design', 'dubai', 'remote-uae'],
  },
  {
    slug: 'fullstack',
    label: 'Full-Stack Engineering',
    title: 'Full-Stack Developer Jobs in UAE',
    h1: 'Full-Stack Software Engineer Jobs in UAE',
    description: 'Search full-stack developer roles (React, Node.js, Java, Python, TypeScript) in Dubai, Abu Dhabi, and remote-UAE.',
    intro: 'Browse full-stack engineering positions across UAE startups, enterprises, and product teams.',
    category: 'fullstack',
    relatedSlugs: ['fullstack-dubai', 'backend', 'frontend', 'dubai', 'remote-uae'],
  },
  {
    slug: 'mobile',
    label: 'Mobile Engineering',
    title: 'Mobile Developer Jobs in UAE (iOS, Android, Flutter)',
    h1: 'Mobile App Developer Jobs in UAE',
    description: 'Find iOS, Android, Swift, Kotlin, React Native, and Flutter mobile engineering jobs in Dubai and Abu Dhabi.',
    intro: 'Active mobile engineering roles building consumer and enterprise apps across the UAE.',
    category: 'mobile',
    relatedSlugs: ['frontend', 'fullstack', 'dubai', 'abu-dhabi'],
  },
  {
    slug: 'qa',
    label: 'QA & Testing',
    title: 'QA Engineer & Test Automation Jobs in UAE',
    h1: 'QA Engineer, SDET & Test Automation Jobs in UAE',
    description: 'Browse QA engineer, SDET, Playwright, Selenium, and manual/automation testing jobs across Dubai and Abu Dhabi.',
    intro: 'Active quality assurance, SDET, performance testing, and test automation roles across UAE tech teams.',
    category: 'qa',
    relatedSlugs: ['backend', 'devops', 'dubai', 'abu-dhabi'],
  },
  {
    slug: 'devops',
    label: 'Cloud & DevOps',
    title: 'DevOps, SRE & Cloud Engineer Jobs in UAE',
    h1: 'Cloud, DevOps & SRE Jobs in UAE',
    description: 'Discover AWS, Azure, GCP, Kubernetes, Terraform, CI/CD, and SRE engineering jobs in Dubai, Abu Dhabi, and remote-UAE.',
    intro: 'Active cloud architecture, DevOps, platform engineering, and SRE openings across UAE enterprises and cloud-native teams.',
    category: 'devops',
    relatedSlugs: ['devops-dubai', 'devops-abu-dhabi', 'security', 'backend', 'remote-uae'],
  },
  {
    slug: 'data-ml',
    label: 'Data & AI',
    title: 'Data Engineer, Analytics & AI/ML Jobs in UAE',
    h1: 'Data Engineering, BI & AI/ML Jobs in UAE',
    description: 'Find Data Engineer, Data Scientist, ML Engineer, Snowflake, Databricks, and Power BI jobs across Dubai and Abu Dhabi.',
    intro: 'Explore data engineering, machine learning, AI, analytics, and BI opportunities in the UAE.',
    category: 'data_ml',
    relatedSlugs: ['data-ml-dubai', 'data-ml-abu-dhabi', 'backend', 'dubai', 'abu-dhabi'],
  },
  {
    slug: 'security',
    label: 'Cybersecurity',
    title: 'Cybersecurity, SOC & InfoSec Jobs in UAE',
    h1: 'Cybersecurity, AppSec & SOC Jobs in UAE',
    description: 'Browse cybersecurity, SOC analyst, GRC, cloud security, and penetration testing jobs in Dubai and Abu Dhabi.',
    intro: 'Active information security, SOC, GRC, cloud security, and AppSec openings across regulated and tech-first UAE organizations.',
    category: 'security',
    relatedSlugs: ['security-dubai', 'security-abu-dhabi', 'devops', 'dubai', 'abu-dhabi'],
  },
  {
    slug: 'product-design',
    label: 'Product & Design',
    title: 'Product Manager & UX/UI Design Jobs in UAE',
    h1: 'Product Management & UX/UI Design Jobs in UAE',
    description: 'Find Product Manager, Technical PM, UX Designer, and UI/Product Designer jobs in Dubai and Abu Dhabi.',
    intro: 'Active tech product management, UX research, and product design roles in the UAE.',
    category: 'product_design',
    relatedSlugs: ['frontend', 'fullstack', 'dubai', 'abu-dhabi'],
  },
  {
    slug: 'it-support',
    label: 'IT & Infrastructure',
    title: 'IT Support, SysAdmin & Network Jobs in UAE',
    h1: 'IT Support, SysAdmin & Infrastructure Jobs in UAE',
    description: 'Explore IT Support, System Administrator, Network Engineer, ERP/SAP, and infrastructure jobs across the UAE.',
    intro: 'Active IT infrastructure, systems administration, network engineering, and enterprise support roles across all Emirates.',
    category: 'it_support',
    relatedSlugs: ['dubai', 'abu-dhabi', 'sharjah', 'devops', 'security'],
  },
  {
    slug: 'backend-dubai',
    label: 'Backend · Dubai',
    title: 'Backend Developer Jobs in Dubai',
    h1: 'Backend Software Engineer Jobs in Dubai',
    description: 'Browse active Java, Node.js, Python, Go, and .NET backend developer jobs in Dubai, UAE.',
    intro: 'Verified backend engineering openings in Dubai across fintech, e-commerce, SaaS, and enterprise technology teams.',
    emirate: 'dubai',
    category: 'backend',
    relatedSlugs: ['dubai', 'backend', 'fullstack-dubai', 'devops-dubai'],
  },
  {
    slug: 'frontend-dubai',
    label: 'Frontend · Dubai',
    title: 'Frontend Developer Jobs in Dubai',
    h1: 'Frontend & React Developer Jobs in Dubai',
    description: 'Find React, TypeScript, Angular, and frontend engineering jobs in Dubai, UAE.',
    intro: 'Active frontend and UI engineering openings based in Dubai.',
    emirate: 'dubai',
    category: 'frontend',
    relatedSlugs: ['dubai', 'frontend', 'fullstack-dubai', 'product-design'],
  },
  {
    slug: 'fullstack-dubai',
    label: 'Full-Stack · Dubai',
    title: 'Full-Stack Developer Jobs in Dubai',
    h1: 'Full-Stack Software Engineer Jobs in Dubai',
    description: 'Browse full-stack engineering roles in Dubai across React, Node.js, Java, Python, and cloud stacks.',
    intro: 'Active full-stack developer roles with employers hiring in Dubai.',
    emirate: 'dubai',
    category: 'fullstack',
    relatedSlugs: ['dubai', 'fullstack', 'backend-dubai', 'frontend-dubai'],
  },
  {
    slug: 'devops-dubai',
    label: 'DevOps · Dubai',
    title: 'DevOps & Cloud Engineer Jobs in Dubai',
    h1: 'DevOps, Cloud & SRE Jobs in Dubai',
    description: 'Find AWS, Azure, Kubernetes, Terraform, and SRE DevOps jobs in Dubai, UAE.',
    intro: 'Active cloud, DevOps, and site reliability engineering positions in Dubai.',
    emirate: 'dubai',
    category: 'devops',
    relatedSlugs: ['dubai', 'devops', 'security-dubai', 'backend-dubai'],
  },
  {
    slug: 'data-ml-dubai',
    label: 'Data & AI · Dubai',
    title: 'Data Engineer & AI/ML Jobs in Dubai',
    h1: 'Data Engineering, Analytics & AI Jobs in Dubai',
    description: 'Explore Data Engineer, Data Scientist, ML Engineer, and BI analytics roles in Dubai, UAE.',
    intro: 'Active data platform, analytics, and machine learning roles in Dubai.',
    emirate: 'dubai',
    category: 'data_ml',
    relatedSlugs: ['dubai', 'data-ml', 'backend-dubai', 'data-ml-abu-dhabi'],
  },
  {
    slug: 'security-dubai',
    label: 'Cybersecurity · Dubai',
    title: 'Cybersecurity Jobs in Dubai',
    h1: 'Cybersecurity & InfoSec Jobs in Dubai',
    description: 'Search SOC analyst, AppSec, GRC, and cloud cybersecurity jobs in Dubai, UAE.',
    intro: 'Active cybersecurity and information security positions in Dubai.',
    emirate: 'dubai',
    category: 'security',
    relatedSlugs: ['dubai', 'security', 'devops-dubai', 'security-abu-dhabi'],
  },
  {
    slug: 'backend-abu-dhabi',
    label: 'Backend · Abu Dhabi',
    title: 'Backend Developer Jobs in Abu Dhabi',
    h1: 'Backend Software Engineer Jobs in Abu Dhabi',
    description: 'Find Java, Python, Go, Node.js, and .NET backend engineering jobs in Abu Dhabi, UAE.',
    intro: 'Active backend engineering roles across Abu Dhabi tech, fintech, and enterprise employers.',
    emirate: 'abu_dhabi',
    category: 'backend',
    relatedSlugs: ['abu-dhabi', 'backend', 'devops-abu-dhabi', 'backend-dubai'],
  },
  {
    slug: 'devops-abu-dhabi',
    label: 'DevOps · Abu Dhabi',
    title: 'DevOps & Cloud Engineer Jobs in Abu Dhabi',
    h1: 'DevOps, Cloud & SRE Jobs in Abu Dhabi',
    description: 'Browse AWS, Azure, Kubernetes, and cloud infrastructure DevOps roles in Abu Dhabi, UAE.',
    intro: 'Active DevOps, cloud platform, and SRE opportunities in Abu Dhabi.',
    emirate: 'abu_dhabi',
    category: 'devops',
    relatedSlugs: ['abu-dhabi', 'devops', 'security-abu-dhabi', 'devops-dubai'],
  },
  {
    slug: 'data-ml-abu-dhabi',
    label: 'Data & AI · Abu Dhabi',
    title: 'Data Engineer & AI Jobs in Abu Dhabi',
    h1: 'Data Engineering & AI/ML Jobs in Abu Dhabi',
    description: 'Discover Data Engineer, ML Engineer, AI Researcher, and BI roles in Abu Dhabi, UAE.',
    intro: 'Active data, analytics, and artificial intelligence openings in Abu Dhabi.',
    emirate: 'abu_dhabi',
    category: 'data_ml',
    relatedSlugs: ['abu-dhabi', 'data-ml', 'backend-abu-dhabi', 'data-ml-dubai'],
  },
  {
    slug: 'security-abu-dhabi',
    label: 'Cybersecurity · Abu Dhabi',
    title: 'Cybersecurity Jobs in Abu Dhabi',
    h1: 'Cybersecurity & InfoSec Jobs in Abu Dhabi',
    description: 'Find cybersecurity, SOC, GRC, and security engineering jobs in Abu Dhabi, UAE.',
    intro: 'Active cybersecurity and risk engineering openings in Abu Dhabi.',
    emirate: 'abu_dhabi',
    category: 'security',
    relatedSlugs: ['abu-dhabi', 'security', 'devops-abu-dhabi', 'security-dubai'],
  },
]

const HUB_MAP = new Map(SEO_HUBS.map((h) => [h.slug, h]))

export function findSeoHub(slug: string | undefined): SeoHub | undefined {
  if (!slug) return undefined
  return HUB_MAP.get(slug.toLowerCase())
}

export function findEmirateHub(emirate: Emirate | null | undefined): SeoHub | undefined {
  if (!emirate) return undefined
  return SEO_HUBS.find((h) => h.emirate === emirate && !h.category && !h.remoteOnly)
}

export function findCategoryHub(category: JobCategory | null | undefined): SeoHub | undefined {
  if (!category) return undefined
  return SEO_HUBS.find((h) => h.category === category && !h.emirate && !h.remoteOnly)
}
