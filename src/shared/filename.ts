export function sanitizeFilename(raw: string, maxLength = 100): string {
  const cleaned = raw.normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f\[\]#^%]/gu, '_')
    .replace(/\.{2,}/gu, '_').trim().replace(/[. ]+$/u, '');
  const name = Array.from(cleaned).slice(0, maxLength).join('').replace(/[. ]+$/u, '') || '未命名';
  return /^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/iu.test(name) ? `_${name}` : name;
}

export function resolveUniqueFilename(base: string, existing: Set<string>, disambiguator?: string): string {
  const taken = new Set([...existing].map(name => name.normalize('NFC').toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  const dot = base.lastIndexOf('.');
  const [stem, extension] = dot > 0 ? [base.slice(0, dot), base.slice(dot)] : [base, ''];
  const first = disambiguator && `${stem}_${sanitizeFilename(disambiguator)}${extension}`;
  if (first && !taken.has(first.toLowerCase())) return first;
  let index = 2;
  while (taken.has(`${stem}-${index}${extension}`.toLowerCase())) index++;
  return `${stem}-${index}${extension}`;
}
