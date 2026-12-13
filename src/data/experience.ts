/** Career timeline for the About page (from the CV; no internal company metrics, by decision). */
export interface Job {
  company: string;
  role: string;
  period: string;
  summary: string;
  /** Optional logo file under /assets/logos/ (SVG/PNG, square-ish); without it a monogram badge is shown. */
  logo?: string;
  /** The logo is light-coloured (made for dark backgrounds): show it on a dark tile instead of a light one. */
  logoOnDark?: boolean;
  /** Notable work done there, one sentence each (no internal metrics). */
  highlights?: readonly { title: string; text: string }[];
}

/** Anchor id for a job heading (also its table-of-contents entry). */
export const jobSlug = (job: Job): string => job.company.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const experience: readonly Job[] = [
  { company: 'Warner Bros.', role: 'Senior Software Engineer', period: 'Nov 2021 – now', logo: '/assets/logos/warner-bros.svg', highlights: [
      { title: 'Account Sharing', text: 'Led the project that enables paid sharing for users outside a single household, rolled out region by region.' },
      { title: 'Financial reporting system', text: 'Built a Spring WebFlux and Kafka reporting system integrating two streaming platforms with SAP, replacing Excel-based reporting.' },
      { title: 'DynamoDB-to-Kafka outbox publisher', text: 'Compared options, chose and implemented the solution, documented it in ADRs and shipped it as a shared library used by several teams.' },
    ], summary: 'Core subscription platform of HBO Max / Max on Kotlin, Spring, Kafka, AWS and Kubernetes; architecture decisions across teams, mentoring and AI-assisted engineering adoption.' },
  { company: 'Equinix', role: 'Staff Software Engineer / Senior Software Engineer', period: 'Jul 2019 – Oct 2021', logo: '/assets/logos/equinix.svg', highlights: [
      { title: 'Hexagonal architecture across microservices', text: 'Started and set the direction for refactoring a ten-microservice system into one consistent hexagonal architecture with shared OpenAPI communication standards, which meant fewer production bugs and, after query optimisation, much faster data-heavy endpoints.' },
      { title: 'Cycle time reduction', text: 'Contributed to the Cycle Time Reduction project for the Direct Connect service, cutting time to market and moving releases from a few per quarter to a few per week.' },
      { title: 'Shared email-sending library', text: 'Built a library for sending email that other teams adopted as a shared dependency.' },
      { title: 'A new product from scratch', text: 'Designed another Equinix product from the ground up and set its architecture standards: hexagonal architecture and OpenAPI with generated code.' },
      { title: 'Working across teams', text: 'Delivered business features together with SRE, platform and security teams, owned features end to end through to operations handover, and conducted technical interviews.' },
    ], summary: 'JVM microservices on Kotlin, Java and Spring Boot, with Kubernetes, Istio and Apigee.' },
  { company: 'PKO BP Finat', role: 'Senior Java Developer / Java Developer', period: 'Jan 2018 – Jun 2019', logo: '/assets/logos/pko-bp-finat.svg', highlights: [
      { title: 'Employee Capital Plans (PPK)', text: 'Team leader and architect of a national retirement-savings system. The product won the Hit of the Year 2020 award (insurance and other financial institutions) and the Złoty Laur Konsumenta (Golden Consumer Laurel) for PKO TFI Employee Capital Plans.' },
      { title: 'Modular monolith', text: 'Designed it with DDD, hexagonal architecture and CQRS, and documented it with the C4 model.' },
      { title: 'Secured public API', text: 'Built it with Spring Security and HMAC signatures, consumer-driven contracts and AsciiDoc documentation.' },
      { title: 'Delivery', text: 'Maintained CI/CD and infrastructure on GitLab CI, nginx and Tomcat, and conducted technical interviews.' },
    ], summary: 'Java, Spring Boot, JPA/Hibernate and Flyway.' },
  { company: 'Cryptomage', role: 'Java Developer / Junior Java Developer', period: 'Feb 2017 – Dec 2017', logo: '/assets/logos/cryptomage.png', logoOnDark: true, summary: 'Spring Boot, PostgreSQL and Neo4j application linking related police cases.' },
  { company: 'Enamor International', role: 'Developer', period: 'Oct 2015 – Jan 2017', logo: '/assets/logos/enamor-international.png', summary: 'Military communication system for physical radio stations in Java and JavaFX.' },
];
