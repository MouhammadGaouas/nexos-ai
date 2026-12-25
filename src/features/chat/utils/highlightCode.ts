import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import c from 'highlight.js/lib/languages/c';
import cpp from 'highlight.js/lib/languages/cpp';
import csharp from 'highlight.js/lib/languages/csharp';
import css from 'highlight.js/lib/languages/css';
import dart from 'highlight.js/lib/languages/dart';
import diff from 'highlight.js/lib/languages/diff';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import go from 'highlight.js/lib/languages/go';
import graphql from 'highlight.js/lib/languages/graphql';
import java from 'highlight.js/lib/languages/java';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import kotlin from 'highlight.js/lib/languages/kotlin';
import lua from 'highlight.js/lib/languages/lua';
import markdown from 'highlight.js/lib/languages/markdown';
import objectivec from 'highlight.js/lib/languages/objectivec';
import perl from 'highlight.js/lib/languages/perl';
import php from 'highlight.js/lib/languages/php';
import plaintext from 'highlight.js/lib/languages/plaintext';
import python from 'highlight.js/lib/languages/python';
import r from 'highlight.js/lib/languages/r';
import ruby from 'highlight.js/lib/languages/ruby';
import rust from 'highlight.js/lib/languages/rust';
import scala from 'highlight.js/lib/languages/scala';
import shell from 'highlight.js/lib/languages/shell';
import sql from 'highlight.js/lib/languages/sql';
import swift from 'highlight.js/lib/languages/swift';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';

const REGISTERED_LANGUAGES = {
  bash,
  c,
  cpp,
  csharp,
  css,
  dart,
  diff,
  dockerfile,
  go,
  graphql,
  java,
  javascript,
  json,
  kotlin,
  lua,
  markdown,
  objectivec,
  perl,
  php,
  plaintext,
  python,
  r,
  ruby,
  rust,
  scala,
  shell,
  sql,
  swift,
  typescript,
  xml,
  yaml,
};

for (const [name, definition] of Object.entries(REGISTERED_LANGUAGES)) {
  hljs.registerLanguage(name, definition);
}

const AUTO_DETECT_LANGUAGES = Object.keys(REGISTERED_LANGUAGES).filter(name => name !== 'plaintext');

const LANGUAGE_LABEL_OVERRIDES: Record<string, string> = {
  'HTML, XML': 'HTML',
  'Shell Session': 'Shell',
};

const SCOPE_COLORS: Record<string, string> = {
  keyword: '#A9A8FF',
  'selector-tag': '#A9A8FF',
  'template-tag': '#A9A8FF',
  doctag: '#A9A8FF',
  operator: '#A9A8FF',
  'variable.language_': '#A9A8FF',
  bullet: '#A9A8FF',
  string: '#6EE7A8',
  regexp: '#6EE7A8',
  'char.escape_': '#6EE7A8',
  'meta-string': '#6EE7A8',
  addition: '#6EE7A8',
  deletion: '#FF8887',
  number: '#F4C76B',
  literal: '#F4C76B',
  symbol: '#F4C76B',
  'variable.constant_': '#F4C76B',
  built_in: '#87D7FF',
  type: '#87D7FF',
  'title.class_': '#C7C5FF',
  'title.class_.inherited__': '#C7C5FF',
  class: '#C7C5FF',
  'selector-class': '#C7C5FF',
  'selector-id': '#C7C5FF',
  tag: '#C7C5FF',
  name: '#C7C5FF',
  'title.function_': '#9AA4FF',
  'title.function.invoke_': '#9AA4FF',
  function: '#9AA4FF',
  title: '#9AA4FF',
  section: '#9AA4FF',
  link: '#9AA4FF',
  attr: '#F0C987',
  attribute: '#F0C987',
  property: '#D5D0FF',
  variable: '#D5D0FF',
  params: '#E3E4EF',
  meta: '#A9A8FF',
  comment: '#8B8EA4',
  quote: '#8B8EA4',
  punctuation: '#B9BDD1',
};

const DEFAULT_CODE_COLOR = '#E3E4EF';

export type HighlightSegment = {
  text: string;
  color: string;
};

export type HighlightedCode = {
  lines: HighlightSegment[][];
  languageLabel: string;
};

const NAMED_ENTITIES: Record<string, string> = {
  lt: '<',
  gt: '>',
  amp: '&',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (match, body: string) => {
    if (body.startsWith('#')) {
      const isHex = body[1] === 'x' || body[1] === 'X';
      const code = Number.parseInt(isHex ? body.slice(2) : body.slice(1), isHex ? 16 : 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? match;
  });
}

function prettifyLanguageName(name: string): string {
  return LANGUAGE_LABEL_OVERRIDES[name] ?? name;
}

function colorForClasses(classes: string[]): string | null {
  const normalized = classes.map(name => name.replace(/^hljs-/, '')).filter(Boolean);
  if (!normalized.length) return null;

  if (normalized.length >= 2) {
    const first = normalized[0];
    const second = normalized[1];
    const composite = SCOPE_COLORS[`${first}.${second}`] ?? SCOPE_COLORS[`${first}-${second}`];
    if (composite) return composite;
  }

  for (let i = normalized.length - 1; i >= 0; i -= 1) {
    const color = SCOPE_COLORS[normalized[i]];
    if (color) return color;
  }
  return null;
}

function resolveColor(stack: string[][]): string {
  for (let i = stack.length - 1; i >= 0; i -= 1) {
    const color = colorForClasses(stack[i]);
    if (color) return color;
  }
  return DEFAULT_CODE_COLOR;
}

function pushSegment(lines: HighlightSegment[][], text: string, color: string) {
  if (!text) return;
  const parts = text.split('\n');
  for (let index = 0; index < parts.length; index += 1) {
    if (index > 0) lines.push([]);
    const part = parts[index];
    if (!part) continue;
    const line = lines[lines.length - 1];
    const previous = line[line.length - 1];
    if (previous && previous.color === color) {
      previous.text += part;
    } else {
      line.push({ text: part, color });
    }
  }
}

function parseHighlightedLines(html: string): HighlightSegment[][] {
  const lines: HighlightSegment[][] = [[]];
  const stack: string[][] = [];
  let index = 0;

  while (index < html.length) {
    if (html[index] === '<') {
      const end = html.indexOf('>', index);
      if (end === -1) {
        pushSegment(lines, decodeEntities(html.slice(index)), resolveColor(stack));
        break;
      }
      const tag = html.slice(index, end + 1);
      if (tag === '</span>') {
        stack.pop();
      } else if (tag.startsWith('<span')) {
        const match = tag.match(/class="([^"]*)"/);
        stack.push(match ? match[1].split(/\s+/).filter(Boolean) : []);
      }
      index = end + 1;
    } else {
      const next = html.indexOf('<', index);
      const raw = next === -1 ? html.slice(index) : html.slice(index, next);
      pushSegment(lines, decodeEntities(raw), resolveColor(stack));
      index = next === -1 ? html.length : next;
    }
  }

  return lines;
}

function labelForLanguage(languageId: string | undefined): string {
  if (!languageId) return 'Plain text';
  const definition = hljs.getLanguage(languageId);
  return prettifyLanguageName(definition?.name ?? languageId);
}

export function highlightCode(rawCode: string, rawLanguage?: string): HighlightedCode {
  const source = rawCode.endsWith('\n') ? rawCode.slice(0, -1) : rawCode;
  const requested = rawLanguage?.trim().split(/\s+/)[0]?.toLowerCase() ?? '';
  const requestedDefinition = requested ? hljs.getLanguage(requested) : undefined;

  if (requestedDefinition) {
    const { value } = hljs.highlight(source, { language: requested, ignoreIllegals: true });
    return {
      lines: parseHighlightedLines(value),
      languageLabel: prettifyLanguageName(requestedDefinition.name ?? requested),
    };
  }

  if (source.trim().length > 0 && source.length <= 20_000) {
    const auto = hljs.highlightAuto(source, AUTO_DETECT_LANGUAGES);
    if (auto.language && auto.relevance >= 7) {
      return {
        lines: parseHighlightedLines(auto.value),
        languageLabel: labelForLanguage(auto.language),
      };
    }
  }

  const { value } = hljs.highlight(source, { language: 'plaintext', ignoreIllegals: true });
  return {
    lines: parseHighlightedLines(value),
    languageLabel: 'Plain text',
  };
}

export function preprocessTaskLists(markdown: string): string {
  let fenceCharacter: string | null = null;

  return markdown
    .split('\n')
    .map(line => {
      const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
      if (fenceMatch) {
        const character = fenceMatch[1][0];
        if (!fenceCharacter) {
          fenceCharacter = character;
        } else if (fenceCharacter === character) {
          fenceCharacter = null;
        }
        return line;
      }

      if (fenceCharacter) return line;

      return line.replace(/^(\s*[-*+]\s+)\[([ xX])\]\s+/, (_match, prefix: string, state: string) => {
        const checkbox = state.toLowerCase() === 'x' ? '☑' : '☐';
        return `${prefix}${checkbox} `;
      });
    })
    .join('\n');
}
