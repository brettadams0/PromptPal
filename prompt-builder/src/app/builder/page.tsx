import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { JsonLd } from '@/lib/jsonld';
import { BuilderLoader } from '@/components/builder/builder-loader';

const DESCRIPTION = 'Fill in a prompt template, check it, and export it as text or a Claude API call.';

export const metadata: Metadata = {
  ...pageMeta('/builder', 'Prompt builder', DESCRIPTION),
};

export default function BuilderPage() {
  return (
    <>
      <JsonLd page={{ path: '/builder', name: 'PromptPal prompt builder', description: DESCRIPTION }} app />
      <div className="container-page pt-8">
        <h1 className="text-2xl font-semibold tracking-tight">Prompt builder</h1>
        <p className="text-muted-foreground mt-1 text-sm">Fill in fields, check the result and copy your prompt.</p>
      </div>
      <BuilderLoader />
    </>
  );
}
