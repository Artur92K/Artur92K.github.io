export interface Series {
  id: string;
  title: string;
  /** Post ids (slugs) in reading order. */
  posts: readonly string[];
}

export const seriesList: readonly Series[] = [
  {
    id: 'greenfield-vs-legacy',
    title: 'Greenfield vs Legacy',
    posts: [
      'legacy-greenfield-unexpected-benefits',
      'legacy-greenfield-pain-is-temporary',
      'legacy-greenfield-ai-impact',
    ],
  },
];
