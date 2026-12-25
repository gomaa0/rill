import { describe, expect, it } from 'vitest';
import { dict, subtopicCount } from '@/lib/i18n';
import { cleanCode, cleanEmail, cleanName } from '@/lib/input';
import { childrenOf, pathTo, topicName, type Topic } from '@/lib/topics';

describe('Arabic', () => {
  it('uses the right plural form', () => {
    expect([0, 1, 2, 3, 11, 100].map((n) => subtopicCount('ar', n))).toEqual([
      'لا مواضيع فرعية', 'موضوع فرعي واحد', 'موضوعان فرعيان', '3 مواضيع فرعية', '11 موضوعًا فرعيًا', '100 موضوع فرعي']);
  });
  it('leaves no text blank', () => {
    const blanks = (o: object, at = ''): string[] => Object.entries(o).flatMap(([k, v]) =>
      typeof v === 'string' ? (v.trim() ? [] : [at + k]) : blanks(v, `${at}${k}.`));
    expect(blanks(dict('ar'))).toEqual([]);
  });
});

describe('input', () => {
  it('reads codes typed with Arabic digits, spaces or dashes', () => {
    expect(['١٢٣٤٥٦', '۱۲۳۴۵۶', ' 123-456 '].map(cleanCode)).toEqual(['123456', '123456', '123456']);
  });
  it('checks emails', () => {
    expect(cleanEmail(' Me@Example.com ')).toBe('me@example.com');
    expect([null, '', 'me', 'me@x', 'a b@x.co'].map(cleanEmail)).toEqual([null, null, null, null, null]);
  });
  it('checks names', () => {
    expect(cleanName('  أم   سارة ', 60)).toBe('أم سارة');
    expect([cleanName('   ', 60), cleanName('x'.repeat(61), 60)]).toEqual([null, null]);
  });
});

describe('topics', () => {
  const topic = (id: string, parent_id: string | null, position = 0): Topic => ({ id, parent_id, position, profile_id: null, name: id, name_ar: id === 'a' ? 'أ' : null });
  const all = [topic('a', null), topic('c', 'a', 2), topic('b', 'a', 1), topic('d', 'c')];
  it('orders children and builds the path', () => {
    expect(childrenOf(all, 'a').map((t) => t.id)).toEqual(['b', 'c']);
    expect(pathTo(all, 'd').map((t) => t.id)).toEqual(['a', 'c', 'd']);
    expect(pathTo(all, 'missing')).toEqual([]);
  });
  it('falls back to the original name', () => {
    expect([topicName(all[0]!, 'ar'), topicName(all[1]!, 'ar')]).toEqual(['أ', 'c']);
  });
});
