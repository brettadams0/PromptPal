import type { PromptDocument } from './schema';

/** The home page's example: a reusable email prompt with invented, believable details. */
export const DEMO = {
  name: 'Email',
  category: 'business',
  system: '',
  prompt: `Write an email to {{recipient}}.

Purpose: {{purpose}}
{{#if details}}Include: {{details}}
{{/if}}Tone: {{tone}}.
Keep it under 120 words, put the ask in the first two sentences, and end with one specific next step. Include a subject line.`,
  variables: [
    { name: 'recipient' as const, label: 'Recipient', type: 'text', required: true },
    { name: 'purpose' as const, label: 'Purpose', type: 'text', required: true },
    { name: 'tone' as const, label: 'Tone', type: 'text', required: true },
    { name: 'details' as const, label: 'Details (optional)', type: 'textarea' },
  ],
  values: {
    recipient: 'Priya at Northgate Print',
    purpose: 'ask whether the event posters can ship a day early',
    tone: 'friendly and brief',
    details: 'The launch event is this Friday.',
  },
} satisfies PromptDocument;
