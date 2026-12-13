/** Conferences and meetups attended (from LinkedIn / CV). */
export interface Conference { name: string; years?: readonly number[] }

export const conferences: readonly Conference[] = [
  { name: '4Developers', years: [2016, 2018] },
  { name: 'CodeEurope', years: [2016] },
  { name: 'Confitura', years: [2017, 2019, 2023] },
  { name: 'Sekurak Hacking Party', years: [2018, 2019] },
  { name: 'AWS Summit Warsaw', years: [2019, 2026] },
  { name: 'Boiling Frogs', years: [2020] },
  { name: 'DoingJavaBetter', years: [2021] },
  { name: 'Ya!vaConf', years: [2022] },
  { name: 'AWS Cloud Day Warsaw', years: [2024] },
  { name: 'AWS Summit Katowice', years: [2025] },
  { name: 'WJUG meetups' },
  { name: 'SysOps/DevOps Polska meetups' },
];
