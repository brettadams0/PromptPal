import type { PromptDocument } from './schema';

export const DEMO = {
  name: 'Demo',
  category: 'writing',
  system: '',
  prompt: `Summarize this for {{audience}}.

<document>
{{document}}
</document>
{{#if focus}}Prioritise anything about {{focus}}.
{{/if}}Start with a one-line takeaway.`,
  variables: [
    { name: 'audience' as const, label: 'Audience', type: 'text', required: true },
    { name: 'document' as const, label: 'Document', type: 'textarea', required: true },
    { name: 'focus' as const, label: 'Focus (optional)', type: 'text' },
  ],
  values: {
    audience: 'the on-call engineer',
    document: 'Postmortem: [insert timeline]…',
    focus: 'incident timing',
  },
} satisfies PromptDocument;
