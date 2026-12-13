/** Conferences and meetups attended (from LinkedIn / CV). */
export interface Conference {
  name: string;
  years?: readonly number[];
  /** File in public/assets/icons/conf/ (the event's favicon / logo mark). */
  logo?: string;
}

export const conferences: readonly Conference[] = [
  { name: '4Developers', logo: '4developers.png', years: [2016, 2018] },
  { name: 'CodeEurope', years: [2016] },
  { name: 'Confitura', logo: 'confitura.png', years: [2017, 2019, 2023] },
  { name: 'Sekurak Hacking Party', logo: 'sekurak.png', years: [2018, 2019] },
  { name: 'AWS Summit Warsaw', logo: 'aws.png', years: [2019, 2026] },
  { name: 'Boiling Frogs', logo: 'boilingfrogs.png', years: [2020] },
  { name: 'DoingJavaBetter', years: [2021] },
  { name: 'Ya!vaConf', logo: 'yavaconf.png', years: [2022] },
  { name: 'AWS Cloud Day Warsaw', logo: 'aws.png', years: [2024] },
  { name: 'AWS Summit Katowice', logo: 'aws.png', years: [2025] },
  { name: 'WJUG meetups', logo: 'wjug.png' },
  { name: 'SysOps/DevOps Polska meetups', logo: 'sysops-devops-polska.png' },
];
