export type PageMetadata = {
  title: string;
  description: string;
  h1: string[];
  canonical?: string;
};

export type Finding = {
  id: string;
  level: 'pass' | 'warning';
  message: string;
};

export type Analysis = { score: number; findings: Finding[] };

/** Evaluate supplied metadata using transparent, advisory rules. */
export function analyzePage(page: PageMetadata): Analysis {
  const title = page.title.trim();
  const description = page.description.trim();
  const headings = page.h1.filter(value => value.trim().length > 0);
  const findings: Finding[] = [
    {
      id: 'title',
      level: title.length >= 10 && title.length <= 60 ? 'pass' : 'warning',
      message: title.length >= 10 && title.length <= 60
        ? 'Title is within the suggested 10–60 character range.'
        : 'Consider a descriptive title of 10–60 characters.'
    },
    {
      id: 'description',
      level: description.length >= 50 && description.length <= 160 ? 'pass' : 'warning',
      message: description.length >= 50 && description.length <= 160
        ? 'Description is within the suggested 50–160 character range.'
        : 'Consider a concise description of 50–160 characters.'
    },
    {
      id: 'h1',
      level: headings.length === 1 ? 'pass' : 'warning',
      message: headings.length === 1 ? 'One nonempty H1 was supplied.' : 'Consider providing one clear, nonempty H1.'
    },
    {
      id: 'canonical',
      level: page.canonical?.trim() ? 'pass' : 'warning',
      message: page.canonical?.trim() ? 'A canonical value was supplied.' : 'Consider whether this page needs a canonical URL.'
    }
  ];
  return { score: Math.round(findings.filter(item => item.level === 'pass').length / findings.length * 100), findings };
}
