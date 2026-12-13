import type { NavIcon } from '../lib/nav-icons';

/** Skills for the About page (from the CV), grouped. `icon` = file in public/assets/icons/tech/ (`.svg` unless the name has its own extension) (brand colours; Simple Icons CC0 / Devicon; near-black marks lightened for the dark page). */
export interface Skill { name: string; icon?: string }
export interface SkillGroup { name: string; icon: NavIcon; items: readonly Skill[] }

const s = (name: string, icon?: string): Skill => (icon ? { name, icon } : { name });

const groups: readonly SkillGroup[] = [
  { name: 'Leadership', icon: 'users', items: [s('Technical leadership'), s('Mentoring'), s('Knowledge sharing'), s('Cross-team architecture decisions and ADRs'), s('Technical interviews')] },
  { name: 'AI-assisted engineering', icon: 'sparkles', items: [s('Claude Code', 'claude'), s('Cursor', 'cursor'), s('Grok', 'grok'), s('Spec-driven development (SDD)'), s('Agentic workflows'), s('Model Context Protocol (MCP)'), s('Custom MCP server'), s('Vector databases'), s('Token usage optimisation')] },
  { name: 'Languages & frameworks', icon: 'code', items: [s('Kotlin', 'kotlin'), s('Java', 'java'), s('Spring Boot', 'spring'), s('Spring WebFlux', 'spring'), s('Spring Security', 'spring'), s('Spring Data', 'spring'), s('Spring Cloud Config', 'spring'), s('Hibernate/JPA', 'hibernate'), s('Maven', 'apachemaven')] },
  { name: 'Architecture & design', icon: 'blocks', items: [s('Microservices'), s('Event-driven architecture'), s('Domain-driven design'), s('Hexagonal architecture'), s('CQRS'), s('Modular monolith'), s('C4 model'), s('Resilient systems design')] },
  { name: 'APIs & integration', icon: 'plug', items: [s('REST'), s('OpenAPI', 'openapiinitiative'), s('gRPC', 'grpc'), s('Consumer-driven contracts')] },
  { name: 'Messaging & data', icon: 'database', items: [s('Apache Kafka', 'apachekafka'), s('PostgreSQL', 'postgresql'), s('DynamoDB', 'dynamodb'), s('Neo4j', 'neo4j'), s('Redis', 'redis'), s('Flyway', 'flyway')] },
  { name: 'Cloud & infrastructure', icon: 'cloud', items: [s('AWS', 'aws'), s('Kubernetes', 'kubernetes'), s('Istio', 'istio'), s('Docker', 'docker'), s('Terraform', 'terraform'), s('Terragrunt', 'terragrunt'), s('CloudFormation', 'cloudformation'), s('Ansible', 'ansible'), s('HashiCorp Vault', 'vault')] },
  { name: 'CI/CD', icon: 'workflow', items: [s('Jenkins', 'jenkins'), s('GitHub Actions', 'githubactions'), s('GitLab CI', 'gitlab'), s('ArgoCD', 'argo')] },
  { name: 'Observability', icon: 'activity', items: [s('Prometheus', 'prometheus'), s('Grafana', 'grafana'), s('Kibana (ELK)', 'kibana'), s('AppDynamics', 'appdynamics'), s('PagerDuty', 'pagerduty'), s('Alerting and incident response')] },
  { name: 'Testing', icon: 'flask', items: [s('JUnit', 'junit5'), s('Mockito', 'mockito.png'), s('WireMock', 'wiremock.png'), s('BDD'), s('Contract testing')] },
  { name: 'Tools', icon: 'wrench', items: [s('Jira', 'jira'), s('Confluence', 'confluence'), s('Miro', 'miro'), s('PlantUML', 'plantuml'), s('draw.io', 'drawio'), s('Rancher', 'rancher')] },
];

/** Within a group, technologies with an icon come first; otherwise the order above is kept (Array#sort is stable). */
export const skills: readonly SkillGroup[] = groups.map((g) => ({
  ...g,
  items: [...g.items].sort((a, b) => Number(Boolean(b.icon)) - Number(Boolean(a.icon))),
}));

/** Anchor id for a skill group heading (also its table-of-contents entry). */
export const groupSlug = (g: SkillGroup): string => `skills-${g.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
