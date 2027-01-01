export interface Statement {
  /** Start and end offsets in the script, without the semicolon. */
  from: number;
  to: number;
  text: string;
}

/**
 * Finds quoted text and comments, so a semicolon or keyword inside them is not
 * mistaken for SQL. Returns the offset just past the token starting at `i`, or
 * `i` if none starts there.
 */
function skipToken(sql: string, i: number): number {
  const end = (close: string, from: number) => {
    const at = sql.indexOf(close, from);
    return at === -1 ? sql.length : at + close.length;
  };
  const char = sql[i];

  if (char === "'") {
    const before = sql[i - 1] ?? '';
    // E'...' strings also allow \' inside
    const escapes = /e/i.test(before) && !/[\w$]/.test(sql[i - 2] ?? '');
    for (let j = i + 1; j < sql.length; j++) {
      if (escapes && sql[j] === '\\') j++;
      else if (sql[j] === "'") return j + 1;
    }
    return sql.length;
  }
  if (char === '"') return end('"', i + 1);
  if (sql.startsWith('--', i)) return end('\n', i);
  if (sql.startsWith('/*', i)) {
    let depth = 1; // Postgres comments can nest
    let j = i + 2;
    while (j < sql.length && depth > 0) {
      if (sql.startsWith('/*', j)) {
        depth++;
        j += 2;
      } else if (sql.startsWith('*/', j)) {
        depth--;
        j += 2;
      } else j++;
    }
    return j;
  }
  if (char === '$' && !/[\w$]/.test(sql[i - 1] ?? '')) {
    const tag = /^\$(?:[A-Za-z_]\w*)?\$/.exec(sql.slice(i, i + 65))?.[0];
    if (tag) return end(tag, i + tag.length);
  }
  return i;
}

const isComment = (sql: string, i: number) =>
  sql.startsWith('--', i) || sql.startsWith('/*', i);

export function splitStatements(sql: string): Statement[] {
  const statements: Statement[] = [];
  let from = -1; // offset of the first real character, -1 until found
  let to = 0;
  let beginAtomic = false;
  let depth = 0;

  const finish = () => {
    if (from !== -1) statements.push({ from, to, text: sql.slice(from, to) });
    from = -1;
    beginAtomic = false;
    depth = 0;
  };

  for (let i = 0; i < sql.length;) {
    const next = skipToken(sql, i);
    if (next > i) {
      if (!isComment(sql, i)) {
        if (from === -1) from = i;
        to = next;
      }
      i = next;
      continue;
    }
    const char = sql[i]!;
    if (char === ';' && !beginAtomic) {
      finish();
      i++;
      continue;
    }
    const word = /^[A-Za-z_]\w*/.exec(sql.slice(i, i + 64))?.[0];
    if (word) {
      // Function bodies written as BEGIN ATOMIC ... END contain semicolons.
      if (/^begin$/i.test(word) && /^\s+atomic\b/i.test(sql.slice(i + 5))) {
        beginAtomic = true;
      } else if (beginAtomic && /^case$/i.test(word)) depth++;
      else if (beginAtomic && /^end$/i.test(word)) {
        if (depth > 0) depth--;
        else beginAtomic = false;
      }
    }
    const length = word?.length ?? 1;
    if (!/\s/.test(char)) {
      if (from === -1) from = i;
      to = i + length;
    }
    i += length;
  }
  finish();
  return statements;
}

/** The statement the cursor is in, or the closest one before it. */
export function statementAt(
  sql: string,
  cursor: number,
): Statement | undefined {
  const all = splitStatements(sql);
  return all.findLast((s) => s.from <= cursor) ?? all[0];
}

/** Replaces quoted text and comments with spaces. */
function maskTokens(sql: string): string {
  let out = '';
  for (let i = 0; i < sql.length;) {
    const next = skipToken(sql, i);
    out += next > i ? ' x ' : sql[i];
    i = next > i ? next : i + 1;
  }
  return out;
}

const WRITES_ROWS =
  /^\s*update\b|\bupdate\s+(?:only\s+)?[\w.\s]+?\sset\b|\bdelete\s+from\b/i;
const UPSERT = /\bdo\s+update\s+set\b/gi;

/** Why a statement deserves a second look before running, or null. */
export function dangerOf(sql: string): string | null {
  let rest = maskTokens(sql);
  const kind = /^\s*(drop|truncate)\b/i.exec(rest)?.[1];
  if (kind) return `${kind.toUpperCase()} can't be undone.`;
  // Comments on functions or triggers can contain these words harmlessly.
  if (/^\s*(create|alter|grant|revoke|comment)\b/i.test(rest)) return null;

  const unfiltered = (part: string) => {
    const clean = part.replace(UPSERT, ' ');
    return WRITES_ROWS.test(clean) && !/\bwhere\b/i.test(clean);
  };
  // Check the innermost parentheses first, so a WHERE in a subquery
  // doesn't count as a WHERE of the statement around it.
  for (;;) {
    const group = /\(([^()]*)\)/.exec(rest);
    if (!group) break;
    if (unfiltered(group[1]!)) return 'It changes every row: no WHERE.';
    rest = rest.replace(group[0], () => ' x ');
  }
  return unfiltered(rest) ? 'It changes every row: no WHERE.' : null;
}
