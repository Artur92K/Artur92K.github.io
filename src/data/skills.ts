/** Skills for the About page (from the CV), grouped. `icon` = file name in public/assets/icons/tech/ (brand colours; Simple Icons CC0 / Devicon; near-black marks lightened for the dark page). */
export interface Skill { name: string; icon?: string }
export interface SkillGroup { name: string; items: readonly Skill[] }

const s = (name: string, icon?: string): Skill => (icon ? { name, icon } : { name });

export const skills: readonly SkillGroup[] = [
  { name: 'Languages & frameworks', items: [s('Kotlin', 'kotlin'), s('Java', 'java'), s('Spring Boot', 'spring'), s('Spring WebFlux', 'spring'), s('Spring Security', 'spring'), s('Spring Data', 'spring'), s('Spring Cloud Config', 'spring'), s('Hibernate/JPA', 'hibernate'), s('Maven', 'apachemaven')] },
  { name: 'Architecture & design', items: [s('Microservices'), s('Event-driven architecture'), s('Domain-driven design'), s('Hexagonal architecture'), s('CQRS'), s('Modular monolith'), s('C4 model'), s('Resilient systems design')] },
  { name: 'APIs & integration', items: [s('REST'), s('OpenAPI', 'openapiinitiative'), s('gRPC', 'grpc'), s('Protocol Buffers'), s('Consumer-driven contracts')] },
  { name: 'Messaging & data', items: [s('Apache Kafka', 'apachekafka'), s('PostgreSQL', 'postgresql'), s('DynamoDB'), s('Neo4j', 'neo4j'), s('Redis', 'redis'), s('Flyway', 'flyway')] },
  { name: 'Cloud & infrastructure', items: [s('AWS', 'aws'), s('Kubernetes', 'kubernetes'), s('Istio', 'istio'), s('Docker', 'docker'), s('Terraform', 'terraform'), s('Terragrunt'), s('CloudFormation'), s('Ansible', 'ansible'), s('HashiCorp Vault', 'vault')] },
  { name: 'CI/CD', items: [s('Jenkins', 'jenkins'), s('GitHub Actions', 'githubactions'), s('GitLab CI', 'gitlab'), s('ArgoCD', 'argo')] },
  { name: 'Observability', items: [s('Prometheus', 'prometheus'), s('Grafana', 'grafana'), s('Kibana (ELK)', 'kibana'), s('AppDynamics'), s('PagerDuty', 'pagerduty'), s('Alerting and incident response')] },
  { name: 'Testing', items: [s('JUnit', 'junit5'), s('Mockito'), s('WireMock'), s('BDD'), s('Contract testing')] },
  { name: 'AI-assisted engineering', items: [s('Claude Code', 'claude'), s('Spec-driven development (SDD)'), s('Agentic workflows'), s('Model Context Protocol (MCP)'), s('Custom MCP server'), s('Vector databases'), s('Token usage optimisation')] },
  { name: 'Leadership', items: [s('Technical leadership'), s('Mentoring'), s('Knowledge sharing'), s('Cross-team architecture decisions and ADRs'), s('Technical interviews')] },
  { name: 'Tools', items: [s('Jira', 'jira'), s('Confluence', 'confluence'), s('Miro', 'miro'), s('PlantUML'), s('draw.io'), s('Rancher', 'rancher')] },
];
