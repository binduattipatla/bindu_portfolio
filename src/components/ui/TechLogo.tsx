import type { ConceptGlyph } from "@/lib/data";

/**
 * Real brand marks live as flat SVG files in /public/logos (sourced from the
 * devicon and simple-icons projects — see /public/logos/LICENSE-*.txt).
 * BRAND maps a data.ts `logo` slug to its file and an official brand hex,
 * used only for the soft background glow permitted by the design rules.
 */
export const BRAND: Record<string, { label: string; color: string }> = {
  python: { label: "Python", color: "#3776AB" },
  javascript: { label: "JavaScript", color: "#F7DF1E" },
  typescript: { label: "TypeScript", color: "#3178C6" },
  csharp: { label: "C#", color: "#512BD4" },
  go: { label: "Go", color: "#00ADD8" },
  java: { label: "Java", color: "#F89820" },
  c: { label: "C", color: "#5C6BC0" },
  cplusplus: { label: "C++", color: "#00599C" },
  nodejs: { label: "Node.js", color: "#5FA04E" },
  express: { label: "Express", color: "#3a3a3a" },
  fastapi: { label: "FastAPI", color: "#009688" },
  grpc: { label: "gRPC", color: "#4285F4" },
  swagger: { label: "Swagger", color: "#85EA2D" },
  dotnet: { label: ".NET", color: "#512BD4" },
  efcore: { label: "Entity Framework Core", color: "#8C3D9D" },
  react: { label: "React", color: "#61DAFB" },
  angular: { label: "Angular", color: "#DD0031" },
  rxjs: { label: "RxJS", color: "#B7178C" },
  html5: { label: "HTML5", color: "#E34F26" },
  css3: { label: "CSS3", color: "#1572B6" },
  bootstrap: { label: "Bootstrap", color: "#7952B3" },
  azure: { label: "Azure", color: "#0078D4" },
  langchain: { label: "LangChain", color: "#7FC8FF" },
  googlegemini: { label: "Google Gemini", color: "#8E75B2" },
  sqlserver: { label: "SQL Server", color: "#CC2927" },
  postgresql: { label: "PostgreSQL", color: "#4169E1" },
  mongodb: { label: "MongoDB", color: "#47A248" },
  azuresql: { label: "Azure SQL", color: "#0078D4" },
  redis: { label: "Redis", color: "#FF4438" },
  cosmosdb: { label: "Cosmos DB", color: "#0078D4" },
  aws: { label: "AWS", color: "#FF9900" },
  kafka: { label: "Kafka", color: "#231F20" },
  rabbitmq: { label: "RabbitMQ", color: "#FF6600" },
  docker: { label: "Docker", color: "#2496ED" },
  kubernetes: { label: "Kubernetes", color: "#326CE5" },
  terraform: { label: "Terraform", color: "#844FBA" },
  azuredevops: { label: "Azure DevOps", color: "#0078D7" },
  githubactions: { label: "GitHub Actions", color: "#2088FF" },
  jenkins: { label: "Jenkins", color: "#D24939" },
  git: { label: "Git", color: "#F05032" },
  powershell: { label: "PowerShell", color: "#5391FE" },
  prometheus: { label: "Prometheus", color: "#E6522C" },
  grafana: { label: "Grafana", color: "#F46800" },
  datadog: { label: "Datadog", color: "#632CA6" },
  selenium: { label: "Selenium", color: "#43B02A" },
  playwright: { label: "Playwright", color: "#2EAD33" },
  postman: { label: "Postman", color: "#FF6C37" },
  github: { label: "GitHub", color: "#181717" },
  oauth: { label: "OAuth", color: "#000000" },
  oracle: { label: "Oracle", color: "#F80000" },
};

export function isBrand(logo?: string): logo is keyof typeof BRAND {
  return !!logo && logo in BRAND;
}

const glyphPaths: Record<ConceptGlyph, React.ReactNode> = {
  pipeline: (
    <>
      <rect x="3" y="5" width="18" height="4" rx="1.5" />
      <rect x="3" y="10.5" width="18" height="4" rx="1.5" />
      <rect x="3" y="16" width="12" height="4" rx="1.5" />
    </>
  ),
  graph: (
    <>
      <circle cx="5" cy="6" r="2" />
      <circle cx="19" cy="6" r="2" />
      <circle cx="12" cy="18" r="2" />
      <path d="M6.8 7.2 10.5 16.3M17.2 7.2 13.5 16.3M7 6h10" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.3 15.3 21 21" />
    </>
  ),
  puzzle: (
    <path d="M9 4h4a1 1 0 0 1 1 1v2.2a1.8 1.8 0 1 0 0 3.6V13a1 1 0 0 1-1 1h-2.2a1.8 1.8 0 1 1-3.6 0H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h2.2a1.8 1.8 0 1 0 3.6 0V5a1 1 0 0 1-1-1Z" />
  ),
  gauge: (
    <>
      <path d="M4 16a8 8 0 0 1 16 0" />
      <path d="M12 16 16 9" />
      <circle cx="12" cy="16" r="1.3" />
    </>
  ),
  shield: <path d="M12 3 19 6v5c0 5-3.2 8-7 10-3.8-2-7-5-7-10V6Z" />,
  spark: <path d="M12 3v6M12 15v6M3 12h6M15 12h6M6 6l4.2 4.2M17.8 17.8 13.6 13.6M6 18l4.2-4.2M17.8 6.2 13.6 10.4" />,
  cycle: (
    <>
      <path d="M4 10a8 8 0 0 1 14.5-4.5M20 4v5h-5" />
      <path d="M20 14a8 8 0 0 1-14.5 4.5M4 20v-5h5" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3 21 8l-9 5-9-5Z" />
      <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="m7 9 3 3-3 3M13 15h4" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  checkShield: (
    <>
      <path d="M12 3 19 6v5c0 5-3.2 8-7 10-3.8-2-7-5-7-10V6Z" />
      <path d="m9 12 2 2 4-4.5" />
    </>
  ),
};

export function ConceptGlyphIcon({ glyph, className }: { glyph: ConceptGlyph; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {glyphPaths[glyph]}
    </svg>
  );
}

type TechLogoProps = {
  logo?: string;
  glyph?: ConceptGlyph;
  label: string;
  size?: number;
  glow?: boolean;
  className?: string;
};

/** Renders a real brand SVG (with optional soft tint glow) or a neutral concept glyph. */
export function TechLogo({ logo, glyph, label, size = 28, glow = false, className }: TechLogoProps) {
  if (logo && isBrand(logo)) {
    const brand = BRAND[logo];
    return (
      <span
        className={`tech-logo tech-logo--brand ${className ?? ""}`}
        style={{ width: size, height: size, ["--glow" as string]: brand.color }}
        data-glow={glow ? "true" : "false"}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/logos/${logo}.svg`} alt={`${label} logo`} width={size} height={size} loading="lazy" />
      </span>
    );
  }

  if (glyph) {
    return (
      <span className={`tech-logo tech-logo--concept ${className ?? ""}`} style={{ width: size, height: size }}>
        <ConceptGlyphIcon glyph={glyph} className="tech-logo__glyph" />
      </span>
    );
  }

  return null;
}
