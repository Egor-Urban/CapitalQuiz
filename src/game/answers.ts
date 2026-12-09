// ./src/game/answers.ts

export function normalize_answer(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/й/g, 'и')
    .replace(/[–—−‐]/g, '-')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s+/g, ' ');
}


export function generate_hint(text: string) {
  const words = text.split(' ');
  const hints = [];
  for (const word of words) {
    const parts = [];
    for (const part of word.split('-')) {
      if (part.length <= 2) {
        parts.push(part);
      } else {
        const middle = Array(part.length - 2)
          .fill('_')
          .join(' ');
        parts.push(`${part[0].toUpperCase()} ${middle} ${part[part.length - 1]}`);
      }
    }
    hints.push(parts.join(' - '));
  }

  return hints.join('   ');
}
