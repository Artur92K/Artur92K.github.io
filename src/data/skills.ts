/** Skills for the About page (from the CV), grouped; items are shown as one comma-separated line per group. */
export interface SkillGroup { name: string; items: readonly string[] }

export const skills: readonly SkillGroup[] = [
  { name: 'Languages & frameworks', items: ['Kotlin', 'Java', 'Spring Boot', 'Spring WebFlux', 'Spring Security', 'Spring Data', 'Spring Cloud Config', 'Hibernate/JPA', 'Maven'] },
  { name: 'Architecture & design', items: ['Microservices', 'Event-driven architecture', 'Domain-driven design', 'Hexagonal architecture', 'CQRS', 'Modular monolith', 'C4 model', 'Resilient systems design'] },
  { name: 'APIs & integration', items: ['REST', 'OpenAPI', 'gRPC', 'Protocol Buffers', 'Consumer-driven contracts'] },
  { name: 'Messaging & data', items: ['Apache Kafka', 'PostgreSQL (AWS RDS / Aurora)', 'DynamoDB', 'Neo4j', 'Redis', 'Flyway'] },
  { name: 'Cloud & infrastructure', items: ['AWS (EKS, EC2, S3, ECR, SQS, EventBridge, Secrets Manager, RDS, DynamoDB)', 'Kubernetes', 'Istio', 'Docker', 'Terraform', 'Terragrunt', 'CloudFormation', 'Ansible', 'HashiCorp Vault'] },
  { name: 'CI/CD', items: ['Jenkins', 'GitHub Actions', 'GitLab CI', 'ArgoCD'] },
  { name: 'Observability', items: ['Prometheus', 'Grafana', 'Kibana (ELK)', 'AppDynamics', 'PagerDuty', 'Alerting and incident response'] },
  { name: 'Testing', items: ['JUnit', 'Mockito', 'WireMock', 'BDD', 'Contract testing'] },
  { name: 'AI-assisted engineering', items: ['Claude Code', 'Spec-driven development (SDD)', 'Agentic workflows', 'Model Context Protocol (MCP)', 'Custom MCP server', 'Vector databases', 'Token usage optimisation'] },
  { name: 'Leadership', items: ['Technical leadership', 'Mentoring', 'Knowledge sharing (brown bag talks)', 'Cross-team architecture decisions and ADRs', 'Technical interviews'] },
  { name: 'Tools', items: ['Jira', 'Confluence', 'Miro', 'PlantUML', 'draw.io', 'Rancher'] },
];
