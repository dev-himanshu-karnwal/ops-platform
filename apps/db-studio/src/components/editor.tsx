'use client';

import { PostgreSQL, sql } from '@codemirror/lang-sql';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { Compartment, Prec } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { tags } from '@lezer/highlight';
import { basicSetup } from 'codemirror';
import { type Ref, useEffect, useImperativeHandle, useRef } from 'react';
import type { SchemaObjects } from '@/lib/types';

const KEY = 'db-studio:editor';

const theme = [
  EditorView.theme(
    {
      '&': { backgroundColor: 'var(--color-bg)', color: 'var(--color-ink)' },
      '.cm-content': { caretColor: 'var(--color-gold2)' },
      '.cm-cursor': { borderLeftColor: 'var(--color-gold2)' },
      '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground':
        { backgroundColor: '#b8913e55' },
      '.cm-selectionMatch': { backgroundColor: '#b8913e33' },
      '.cm-activeLine': { backgroundColor: '#ffffff08' },
      '.cm-gutters': {
        backgroundColor: 'var(--color-bg)',
        color: 'var(--color-ink3)',
        borderRight: '1px solid var(--color-line)',
      },
      '.cm-activeLineGutter': {
        backgroundColor: 'transparent',
        color: 'var(--color-gold2)',
      },
      '.cm-tooltip, .cm-panels': {
        backgroundColor: 'var(--color-raised)',
        color: 'var(--color-ink)',
        border: '1px solid var(--color-line)',
      },
      '.cm-tooltip-autocomplete > ul > li[aria-selected]': {
        backgroundColor: 'var(--color-gold2)',
        color: '#000',
      },
    },
    { dark: true },
  ),
  syntaxHighlighting(
    HighlightStyle.define([
      { tag: tags.keyword, color: '#d9b865' },
      { tag: [tags.typeName, tags.standard(tags.name)], color: '#c9a9e0' },
      { tag: [tags.string, tags.special(tags.string)], color: '#8fc7a2' },
      { tag: [tags.number, tags.bool, tags.null], color: '#e59f7a' },
      { tag: tags.comment, color: '#8a8a94', fontStyle: 'italic' },
      { tag: [tags.operator, tags.punctuation], color: '#b0b0b8' },
    ]),
  ),
];

export interface EditorHandle {
  text: () => string;
  /** Selected text, or an empty string. */
  selection: () => string;
  cursor: () => number;
  append: (text: string) => void;
}

const language = (objects: SchemaObjects[]) =>
  sql({
    dialect: PostgreSQL,
    schema: Object.fromEntries(
      objects.map((s) => [
        s.name,
        Object.fromEntries(s.tables.map((t) => [t.name, t.columns])),
      ]),
    ),
  });

export function Editor({
  ref,
  objects,
  onRun,
  onRunAll,
  onSelecting,
}: {
  ref: Ref<EditorHandle>;
  objects: SchemaObjects[];
  onRun: () => void;
  onRunAll: () => void;
  /** Whether any text is selected, when that changes. */
  onSelecting: (selecting: boolean) => void;
}) {
  const parent = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(null);
  const languageSlot = useRef(new Compartment());
  const actions = useRef({ onRun, onRunAll, onSelecting });
  useEffect(() => {
    actions.current = { onRun, onRunAll, onSelecting };
  });

  useEffect(() => {
    const run = (name: 'onRun' | 'onRunAll') => () => {
      actions.current[name]();
      return true;
    };
    const editor = new EditorView({
      parent: parent.current!,
      doc: localStorage.getItem(KEY) ?? 'SELECT * FROM platform.users;\n',
      extensions: [
        Prec.highest(
          keymap.of([
            { key: 'Mod-Enter', run: run('onRun') },
            { key: 'Mod-Shift-Enter', run: run('onRunAll') },
          ]),
        ),
        theme,
        basicSetup,
        languageSlot.current.of(language([])),
        EditorView.contentAttributes.of({ 'aria-label': 'SQL editor' }),
        EditorView.updateListener.of((update) => {
          const empty = update.state.selection.main.empty;
          if (empty !== update.startState.selection.main.empty) {
            actions.current.onSelecting(!empty);
          }
          if (update.docChanged) {
            localStorage.setItem(KEY, update.state.doc.toString());
          }
        }),
      ],
    });
    view.current = editor;
    return () => editor.destroy();
  }, []);

  useEffect(() => {
    view.current?.dispatch({
      effects: languageSlot.current.reconfigure(language(objects)),
    });
  }, [objects]);

  useImperativeHandle(ref, () => ({
    text: () => view.current!.state.doc.toString(),
    selection: () => {
      const { state } = view.current!;
      return state.sliceDoc(state.selection.main.from, state.selection.main.to);
    },
    cursor: () => view.current!.state.selection.main.head,
    append: (text) => {
      const editor = view.current!;
      const end = editor.state.doc.length;
      const gap = end === 0 ? '' : '\n\n';
      editor.dispatch({
        changes: { from: end, insert: gap + text },
        selection: { anchor: end + gap.length },
        scrollIntoView: true,
      });
      editor.focus();
    },
  }));

  return <div ref={parent} className="h-full overflow-hidden" />;
}
