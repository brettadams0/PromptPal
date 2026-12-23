import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { TemplateBrowser } from '@/components/templates/template-browser';
import { JsonLd } from '@/lib/jsonld';
import { TEMPLATES } from '@/lib/templates';

const DESCRIPTION =
  'Choose a starting point you can edit: prompt templates for code review, debugging, summaries, email and more.';

export const metadata: Metadata = {
  ...pageMeta('/templates', 'Templates', DESCRIPTION),
};

export default function TemplatesPage() {
  return (
    <div className="container-page py-10">
      <JsonLd page={{ path: '/templates', name: 'PromptPal templates', description: DESCRIPTION }} />
      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight">Templates</h1>
        <p className="text-muted-foreground mt-2">Choose a starting point you can edit.</p>
      </header>
      <TemplateBrowser templates={TEMPLATES} />
    </div>
  );
}
