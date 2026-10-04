// ---------------------------------------------------------------------------
// Single source of truth for all site copy. Every value here is traceable to
// Bindu Attipatla's résumé (including the mailto:/tel:/https: links embedded
// as PDF annotations). Nothing in this file is invented. Components only
// ever read from here — they do not hardcode résumé facts.
// ---------------------------------------------------------------------------

export type Profile = {
  name: string;
  firstName: string;
  initials: string;
  role: string;
  email: string;
  phone: string;
  phoneHref: string;
  linkedin: string;
  linkedinLabel: string;
  portfolio: string;
  portfolioLabel: string;
  resumeHref: string;
  resumeSummary: string;
  gradYear: string;
};

export const PROFILE: Profile = {
  name: "Bindu Attipatla",
  firstName: "BINDU",
  initials: "BA",
  role: "Full Stack Software & Applied AI Engineer",
  email: "binduattipatla@gmail.com",
  phone: "(732) 306-1014",
  phoneHref: "tel:+17323061014",
  linkedin: "https://www.linkedin.com/in/bindu-a-a26811204",
  linkedinLabel: "linkedin.com/in/bindu-a-a26811204",
  portfolio: "https://bindua-portfolio.vercel.app/",
  portfolioLabel: "bindua-portfolio.vercel.app",
  resumeHref: "/Bindu_Sree_Attipatla_Resume.pdf",
  resumeSummary:
    "Full Stack Software Engineer with 5+ years of experience building enterprise applications across financial services, healthcare, and service operations, now delivering Generative AI features end to end from the React interface through to the retrieval pipeline. Builds AI services in Python and FastAPI including RAG pipelines, LangChain and LangGraph agent workflows, prompt engineering, MCP tool integration, and LLMOps on Azure OpenAI and OpenAI GPT-4, and the React and TypeScript frontends that consume them with streamed responses, source citations, and feedback capture.",
  gradYear: "2025",
};

export type NavItem = { href: string; label: string; index: string };

export const NAV: NavItem[] = [
  { href: "about", label: "About", index: "01" },
  { href: "skills", label: "Skills", index: "02" },
  { href: "work", label: "Work", index: "03" },
  { href: "experience", label: "Experience", index: "05" },
  { href: "achievements", label: "Achievements", index: "06" },
  { href: "contact", label: "Contact", index: "07" },
];

// ---------------------------------------------------------------------------
// Skills — "periodic table of my stack"
// ---------------------------------------------------------------------------

export type ConceptGlyph =
  | "pipeline"
  | "graph"
  | "search"
  | "puzzle"
  | "gauge"
  | "shield"
  | "spark"
  | "cycle"
  | "layers"
  | "terminal"
  | "grid"
  | "checkShield";

export type Skill = {
  z: number; // atomic number, sequential across the whole table
  symbol: string;
  name: string;
  kind: "brand" | "concept";
  logo?: string; // slug in /public/logos/{slug}.svg, when kind === "brand"
  glyph?: ConceptGlyph; // when kind === "concept"
  note?: string; // short, true-to-résumé elaboration (used to fold in sub-items)
  usedIn?: string[]; // project ids from PROJECTS that use this skill
};

export type SkillGroup = {
  id: string;
  family: string;
  skills: Skill[];
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "languages",
    family: "Languages",
    skills: [
      { z: 1, symbol: "Py", name: "Python", kind: "brand", logo: "python", usedIn: ["chatbot", "text-to-sql"] },
      { z: 2, symbol: "Js", name: "JavaScript", kind: "brand", logo: "javascript" },
      { z: 3, symbol: "Ts", name: "TypeScript", kind: "brand", logo: "typescript" },
      { z: 4, symbol: "C#", name: "C#", kind: "brand", logo: "csharp" },
      { z: 5, symbol: "Sq", name: "SQL", kind: "concept", glyph: "terminal" },
      { z: 6, symbol: "Go", name: "Go (Golang)", kind: "brand", logo: "go" },
      { z: 7, symbol: "Jv", name: "Java", kind: "brand", logo: "java" },
      { z: 8, symbol: "C", name: "C", kind: "brand", logo: "c" },
      { z: 9, symbol: "C+", name: "C++", kind: "brand", logo: "cplusplus" },
    ],
  },
  {
    id: "backend",
    family: "Backend & APIs",
    skills: [
      { z: 10, symbol: "Nd", name: "Node.js", kind: "brand", logo: "nodejs" },
      { z: 11, symbol: "Ex", name: "Express", kind: "brand", logo: "express" },
      { z: 12, symbol: "Fa", name: "FastAPI", kind: "brand", logo: "fastapi", usedIn: ["chatbot", "text-to-sql"] },
      { z: 13, symbol: "Ae", name: "Async & event-driven services", kind: "concept", glyph: "cycle" },
      { z: 14, symbol: "Ra", name: "REST APIs", kind: "concept", glyph: "grid" },
      { z: 15, symbol: "Gr", name: "gRPC", kind: "brand", logo: "grpc" },
      { z: 16, symbol: "Sw", name: "OpenAPI / Swagger", kind: "brand", logo: "swagger" },
      { z: 17, symbol: "Nt", name: ".NET 6/7/8", kind: "brand", logo: "dotnet", note: "ASP.NET Core Web API" },
      { z: 18, symbol: "Ef", name: "Entity Framework Core", kind: "brand", logo: "efcore" },
      { z: 19, symbol: "Lq", name: "LINQ", kind: "concept", glyph: "layers" },
      { z: 20, symbol: "Dp", name: "Dapper", kind: "concept", glyph: "layers" },
      { z: 21, symbol: "Ms", name: "Microservices", kind: "concept", glyph: "grid" },
    ],
  },
  {
    id: "frontend",
    family: "Frontend",
    skills: [
      { z: 22, symbol: "Rc", name: "React.js", kind: "brand", logo: "react" },
      { z: 23, symbol: "An", name: "Angular", kind: "brand", logo: "angular", note: "AngularJS, Angular Material" },
      { z: 24, symbol: "Rx", name: "RxJS", kind: "brand", logo: "rxjs" },
      { z: 25, symbol: "Ht", name: "HTML5", kind: "brand", logo: "html5" },
      { z: 26, symbol: "Cs", name: "CSS3", kind: "brand", logo: "css3" },
      { z: 27, symbol: "Bs", name: "Bootstrap", kind: "brand", logo: "bootstrap" },
      { z: 28, symbol: "Ui", name: "Responsive UI design", kind: "concept", glyph: "grid" },
    ],
  },
  {
    id: "ai",
    family: "AI Engineering",
    skills: [
      { z: 29, symbol: "Ao", name: "Azure OpenAI", kind: "brand", logo: "azure", usedIn: ["chatbot"] },
      { z: 30, symbol: "Gp", name: "OpenAI GPT-4", kind: "concept", glyph: "spark" },
      { z: 31, symbol: "Lc", name: "LangChain", kind: "brand", logo: "langchain", usedIn: ["text-to-sql"] },
      { z: 32, symbol: "Lg", name: "LangGraph", kind: "concept", glyph: "graph" },
      { z: 33, symbol: "Rg", name: "RAG", kind: "concept", glyph: "pipeline", usedIn: ["chatbot"] },
      { z: 34, symbol: "Em", name: "Embeddings", kind: "concept", glyph: "layers" },
      { z: 35, symbol: "Ch", name: "Semantic & hybrid chunking", kind: "concept", glyph: "grid", usedIn: ["chatbot"] },
      { z: 36, symbol: "Pc", name: "Pinecone", kind: "concept", glyph: "pipeline" },
      { z: 37, symbol: "Fs", name: "FAISS", kind: "concept", glyph: "pipeline", usedIn: ["chatbot"] },
      { z: 38, symbol: "Cr", name: "Chroma", kind: "concept", glyph: "pipeline", usedIn: ["chatbot"] },
      { z: 39, symbol: "As", name: "Azure AI Search", kind: "concept", glyph: "search", usedIn: ["chatbot"] },
      { z: 40, symbol: "Pe", name: "Prompt engineering", kind: "concept", glyph: "terminal" },
      { z: 41, symbol: "Mc", name: "MCP", kind: "concept", glyph: "puzzle" },
      { z: 42, symbol: "Lo", name: "LLMOps", kind: "concept", glyph: "gauge" },
      { z: 43, symbol: "Ev", name: "LLM evaluation", kind: "concept", glyph: "checkShield", usedIn: ["text-to-sql"] },
      { z: 44, symbol: "Ai", name: "Responsible AI", kind: "concept", glyph: "shield" },
    ],
  },
  {
    id: "databases",
    family: "Databases",
    skills: [
      { z: 45, symbol: "Ss", name: "SQL Server", kind: "brand", logo: "sqlserver", usedIn: ["text-to-sql"] },
      { z: 46, symbol: "Pg", name: "PostgreSQL", kind: "brand", logo: "postgresql" },
      { z: 47, symbol: "Mo", name: "MongoDB", kind: "brand", logo: "mongodb" },
      { z: 48, symbol: "Aq", name: "Azure SQL", kind: "brand", logo: "azuresql" },
      { z: 49, symbol: "Rd", name: "Redis", kind: "brand", logo: "redis" },
      { z: 50, symbol: "Cb", name: "Cosmos DB", kind: "brand", logo: "cosmosdb" },
      { z: 51, symbol: "Tq", name: "T-SQL", kind: "concept", glyph: "terminal" },
      { z: 52, symbol: "Sp", name: "Stored procedures", kind: "concept", glyph: "pipeline" },
      { z: 53, symbol: "Ix", name: "Indexing", kind: "concept", glyph: "layers" },
      { z: 54, symbol: "Qo", name: "Query optimization", kind: "concept", glyph: "gauge" },
      { z: 55, symbol: "Xp", name: "Execution plans", kind: "concept", glyph: "graph" },
      { z: 56, symbol: "Si", name: "SSIS", kind: "concept", glyph: "pipeline" },
    ],
  },
  {
    id: "cloud",
    family: "Cloud & Distributed Systems",
    skills: [
      {
        z: 57,
        symbol: "Az",
        name: "Azure",
        kind: "brand",
        logo: "azure",
        note: "App Services, Functions, Service Bus, Event Hub, Event Grid, Key Vault, AKS, Entra ID, Azure Monitor",
      },
      { z: 58, symbol: "Aw", name: "AWS", kind: "brand", logo: "aws", note: "EC2, S3, RDS" },
      { z: 59, symbol: "Kf", name: "Kafka", kind: "brand", logo: "kafka" },
      { z: 60, symbol: "Rb", name: "RabbitMQ", kind: "brand", logo: "rabbitmq" },
      { z: 61, symbol: "Ea", name: "Event-driven architecture", kind: "concept", glyph: "cycle" },
      { z: 62, symbol: "Dc", name: "Distributed caching", kind: "concept", glyph: "layers" },
    ],
  },
  {
    id: "devops",
    family: "DevOps, Testing & Observability",
    skills: [
      { z: 63, symbol: "Dk", name: "Docker", kind: "brand", logo: "docker", usedIn: ["chatbot"] },
      { z: 64, symbol: "K8", name: "Kubernetes", kind: "brand", logo: "kubernetes" },
      { z: 65, symbol: "Tf", name: "Terraform", kind: "brand", logo: "terraform" },
      { z: 66, symbol: "Ad", name: "Azure DevOps", kind: "brand", logo: "azuredevops" },
      { z: 67, symbol: "Ga", name: "GitHub Actions", kind: "brand", logo: "githubactions" },
      { z: 68, symbol: "Jk", name: "Jenkins", kind: "brand", logo: "jenkins" },
      { z: 69, symbol: "Gt", name: "Git", kind: "brand", logo: "git" },
      { z: 70, symbol: "Cc", name: "CI/CD", kind: "concept", glyph: "cycle" },
      { z: 71, symbol: "Ps", name: "PowerShell", kind: "brand", logo: "powershell" },
      { z: 72, symbol: "Pr", name: "Prometheus", kind: "brand", logo: "prometheus" },
      { z: 73, symbol: "Gf", name: "Grafana", kind: "brand", logo: "grafana" },
      { z: 74, symbol: "Dd", name: "Datadog", kind: "brand", logo: "datadog" },
      { z: 75, symbol: "Ap", name: "Application Insights", kind: "concept", glyph: "gauge" },
      { z: 76, symbol: "Xu", name: "xUnit", kind: "concept", glyph: "checkShield" },
      { z: 77, symbol: "Nu", name: "NUnit", kind: "concept", glyph: "checkShield" },
      { z: 78, symbol: "Mq", name: "Moq", kind: "concept", glyph: "checkShield" },
      { z: 79, symbol: "Sl", name: "Selenium", kind: "brand", logo: "selenium" },
      { z: 80, symbol: "Pw", name: "Playwright", kind: "brand", logo: "playwright" },
      { z: 81, symbol: "Po", name: "Postman", kind: "brand", logo: "postman" },
      { z: 82, symbol: "Sc", name: "Agile / Scrum", kind: "concept", glyph: "cycle" },
    ],
  },
];

// ---------------------------------------------------------------------------
// Experience + Education — merged chronologically into one timeline
// ---------------------------------------------------------------------------

export type TimelineItem = {
  id: string;
  kind: "work" | "education";
  start: string; // ISO yyyy-mm for sorting
  range: string; // display string
  title: string;
  place: string;
  detail: string;
  bullets: string[];
};

export const EXPERIENCE: TimelineItem[] = [
  {
    id: "homeserve",
    kind: "work",
    start: "2020-01",
    range: "Jan 2020 – Sep 2021",
    title: "Full Stack Software Engineer",
    place: "HomeServe",
    detail:
      "Built Angular and .NET Core service/reporting applications, with SSIS ETL pipelines and SSRS/Power BI reporting that cut targeted report-generation time by 40%.",
    bullets: [
      "Developed full-stack service and reporting applications with Angular 11, AngularJS, TypeScript, RxJS, HTML5, CSS3, Bootstrap, C#/.NET Core 3.1/5, ASP.NET Core Web API, and SQL Server.",
      "Built Angular screens and reusable TypeScript components for service-request and operational workflows, and progressively migrated AngularJS modules to newer Angular patterns.",
      "Developed backend business services and REST endpoints in C#/.NET Core using dependency injection, LINQ, Entity Framework Core, and Dapper, modernizing legacy WCF/SOAP components.",
      "Built SSIS ETL pipelines and SSRS/Power BI reporting that reduced targeted report-generation and data-processing times by 40%.",
      "Developed Azure Functions and Logic Apps for serverless automation; secured APIs with OAuth 2.0, JWT, and Azure Key Vault.",
    ],
  },
  {
    id: "uhc",
    kind: "work",
    start: "2021-09",
    range: "Sep 2021 – Aug 2023",
    title: "Full Stack Software Engineer",
    place: "UnitedHealthcare",
    detail:
      "Built 12+ Angular screens for enrollment and claims workflows, secured HIPAA-aware services with Azure AD B2C, and lifted peak SQL Server throughput by 40%.",
    bullets: [
      "Developed full-stack healthcare applications supporting enrollment, claims, and operational workflows using Angular, TypeScript, C#/.NET 5/6, ASP.NET Core Web API, Entity Framework Core, and SQL Server.",
      "Built 12+ Angular screens with RxJS, Angular Material, reactive forms, and role-aware UI behavior; contributed React.js components on selected frontend enhancements.",
      "Worked extensively in SQL Server with T-SQL, stored procedures, indexing, and execution-plan analysis, improving throughput on targeted peak workflows by 40%.",
      "Implemented Redis distributed caching and asynchronous workflows with Azure Service Bus and Event Hub.",
      "Secured applications with Azure AD B2C, OAuth 2.0, JWT, and Azure Key Vault aligned with HIPAA-aware engineering.",
      "Containerized services with Docker, deployed microservices to AKS, and automated builds/tests with Azure DevOps, GitHub Actions, shortening release cycles by 35%.",
    ],
  },
  {
    id: "ucm",
    kind: "education",
    start: "2023-08",
    range: "Aug 2023 – May 2025",
    title: "Master of Science, Information Technology",
    place: "University of Central Missouri",
    detail: "Graduate study in Information Technology.",
    bullets: [],
  },
  {
    id: "jpmc",
    kind: "work",
    start: "2025-01",
    range: "Jan 2025 – Present",
    title: "Full Stack Software & Applied AI Engineer",
    place: "JPMorgan Chase",
    detail:
      "Delivers Generative AI features end to end — RAG pipelines indexing 2M+ embeddings, LangGraph agent workflows, and the React interfaces that stream and cite their answers.",
    bullets: [
      "Designed and delivered full-stack financial applications using Node.js, Python, React.js, TypeScript, and C#/.NET 8 across UI, API, database, and integration layers.",
      "Built RAG and document-ingestion pipelines in Python using Azure OpenAI/GPT-4, LangChain, LangGraph, Pinecone, OCR, semantic and hybrid chunking — indexing 5,000+ documents and 2M+ embeddings.",
      "Integrated MCP-based tool interfaces into Python AI workflows with authenticated context, controlled schemas, and LLMOps telemetry.",
      "Built the React/TypeScript frontend for enterprise AI features: streamed LLM responses, source-attribution/citation UI, and in-product feedback capture.",
      "Designed secure REST and gRPC contracts across Node.js, Python, and .NET with OAuth 2.0, JWT, Entra ID, and Key Vault; implemented event-driven processing with Kafka and Azure Service Bus.",
      "Optimized PostgreSQL and SQL Server data access, reducing query response times on targeted read paths by 35%, and applied Redis caching on high-read endpoints.",
      "Containerized and deployed Node.js, Python, and .NET workloads with Docker/Kubernetes (AKS) across Azure and AWS, monitored with Prometheus, Grafana, Datadog, and Application Insights.",
    ],
  },
];

// ---------------------------------------------------------------------------
// Projects — expanding accordion gallery
// ---------------------------------------------------------------------------

export type ProjectFeature = string;

export type ProjectTech = { label: string; logo?: string; glyph?: ConceptGlyph };

export type Project = {
  id: string;
  index: string;
  kicker: string;
  title: string;
  description: string;
  features: ProjectFeature[];
  tech: ProjectTech[];
  github?: string;
};

export const PROJECTS: Project[] = [
  {
    id: "chatbot",
    index: "01",
    kicker: "ABB Accelerator 2025 · Top 15",
    title: "AI-Powered Service Engineer Chatbot",
    description:
      "Built an Azure OpenAI support assistant using a parallel-engine RAG design with semantic, page-aware, and hybrid chunking across Azure AI Search, Chroma, and FAISS, served through FastAPI and Docker.",
    features: [
      "Parallel-engine RAG across Azure AI Search, Chroma, and FAISS",
      "Semantic, page-aware, and hybrid chunking strategies",
      "20% gain in response accuracy from project testing",
      "25% chunking-related improvement across 1,000+ technical manuals",
    ],
    tech: [
      { label: "Azure OpenAI", logo: "azure" },
      { label: "FastAPI", logo: "fastapi" },
      { label: "Docker", logo: "docker" },
      { label: "Azure AI Search", glyph: "search" },
      { label: "Chroma", glyph: "pipeline" },
      { label: "FAISS", glyph: "pipeline" },
    ],
  },
  {
    id: "text-to-sql",
    index: "02",
    kicker: "Independent project",
    title: "Text-to-SQL Agent Workflow",
    description:
      "Developed a schema-aware natural-language-to-SQL workflow using Google Gemini, LangChain, SQL Server, and FastAPI with LLM-as-a-Judge evaluation, reducing test-query errors by 70%.",
    features: [
      "Schema-aware natural-language-to-SQL translation",
      "LLM-as-a-Judge evaluation loop for generated queries",
      "70% reduction in test-query errors",
      "FastAPI service layer over SQL Server",
    ],
    tech: [
      { label: "Google Gemini", logo: "googlegemini" },
      { label: "LangChain", logo: "langchain" },
      { label: "SQL Server", logo: "sqlserver" },
      { label: "FastAPI", logo: "fastapi" },
    ],
  },
];

// ---------------------------------------------------------------------------
// Certifications — ink-flood index
// ---------------------------------------------------------------------------

export type Certification = { id: string; title: string; issuer: string; logo: string };

export const CERTIFICATIONS: Certification[] = [
  {
    id: "oci-ai",
    title: "Oracle Cloud Infrastructure AI Foundations Associate",
    issuer: "Oracle",
    logo: "oracle",
  },
  {
    id: "az-204",
    title: "Microsoft Certified: Azure Developer Associate (AZ-204)",
    issuer: "Microsoft",
    logo: "azure",
  },
  {
    id: "aws-dev",
    title: "AWS Certified Developer - Associate",
    issuer: "AWS",
    logo: "aws",
  },
];

// ---------------------------------------------------------------------------
// Achievements — pinned horizontal gallery. Every number/rank here is lifted
// verbatim from a résumé bullet; each is paired with the real tech brand
// named in that same bullet (or left neutral when no brand logo exists).
// ---------------------------------------------------------------------------

export type Achievement = {
  id: string;
  value: number;
  prefix?: string;
  suffix: string;
  label: string;
  caption: string;
  detail: string;
  logo?: string;
  glyph?: ConceptGlyph;
};

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "embeddings",
    value: 2,
    suffix: "M+",
    label: "embeddings indexed",
    caption: "Enterprise RAG pipeline",
    detail: "JPMorgan Chase — Azure OpenAI + LangChain retrieval across 5,000+ documents",
    logo: "azure",
  },
  {
    id: "accuracy",
    value: 20,
    suffix: "%",
    label: "gain in response accuracy",
    caption: "Top 15 · ABB Accelerator 2025",
    detail: "AI-Powered Service Engineer Chatbot — parallel-engine RAG across 1,000+ technical manuals",
    logo: "azure",
  },
  {
    id: "test-errors",
    value: 70,
    suffix: "%",
    label: "fewer test-query errors",
    caption: "Text-to-SQL Agent Workflow",
    detail: "LLM-as-a-Judge evaluation loop with Google Gemini + LangChain",
    logo: "googlegemini",
  },
  {
    id: "query-speed",
    value: 35,
    suffix: "%",
    label: "faster query response times",
    caption: "JPMorgan Chase",
    detail: "PostgreSQL & SQL Server indexing and execution-plan tuning on targeted read paths",
    logo: "postgresql",
  },
  {
    id: "throughput",
    value: 40,
    suffix: "%",
    label: "higher peak throughput",
    caption: "UnitedHealthcare",
    detail: "T-SQL tuning, Entity Framework Core and Dapper on high-read healthcare workflows",
    logo: "sqlserver",
  },
  {
    id: "reports",
    value: 40,
    suffix: "%",
    label: "faster report generation",
    caption: "HomeServe",
    detail: "SSIS ETL pipelines and SSRS/Power BI reporting",
    glyph: "pipeline",
  },
];
