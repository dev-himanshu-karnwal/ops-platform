import { expect, test } from 'vitest';
import { dangerOf, splitStatements, statementAt } from './sql';

const split = (sql: string) => splitStatements(sql).map((s) => s.text);

test('splits on semicolons and skips empty statements and comments', () => {
  expect(split('select 1; ;\n-- only; a comment\nselect 2')).toEqual([
    'select 1',
    'select 2',
  ]);
  expect(split('-- nothing')).toEqual([]);
});

test('ignores semicolons inside quotes, comments and function bodies', () => {
  const statements = [
    `select ';', 'it''s;', E'a\\';b', "odd;name"`,
    'select 1 /* a; /* nested; */ b; */ + 1',
    'create function f() returns int language plpgsql as $x$ begin; return 1; end $x$',
    'create function g() returns int begin atomic select case when true then 1 end; select 2; end',
  ];
  expect(split(statements.join(';\n'))).toEqual(statements);
});

test('dollar signs in parameters and names are not quotes', () => {
  expect(split('select $1; select a$b$c; select 3')).toHaveLength(3);
});

test('finds the statement at the cursor', () => {
  const sql = 'select 1;\nselect 2;\n';
  expect(statementAt(sql, 3)?.text).toBe('select 1');
  expect(statementAt(sql, 9)?.text).toBe('select 1');
  expect(statementAt(sql, 12)?.text).toBe('select 2');
  expect(statementAt(sql, sql.length)?.text).toBe('select 2');
});

test.each([
  'delete from a',
  'update a.b set x = 1',
  'UPDATE "My Table" SET x = 1',
  'update a set x = (select y from b where b.id = 1)',
  'delete from a -- where id = 1',
  "update a set x = 'where'",
  'with d as (delete from a returning *) select * from d where id = 1',
  'drop table a',
  'truncate a',
])('warns about: %s', (sql) => expect(dangerOf(sql)).not.toBeNull());

test.each([
  'select * from a',
  'delete from a where id = 1',
  'update a set x = 1 where id = 2',
  'select * from a for update',
  'insert into a values (1) on conflict (id) do update set x = 2',
  "select 'delete from a'",
  'create function f() returns void language sql as $$ delete from a $$',
])('stays quiet about: %s', (sql) => expect(dangerOf(sql)).toBeNull());
