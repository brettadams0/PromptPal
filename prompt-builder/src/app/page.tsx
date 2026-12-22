import Link from 'next/link';
import { Triplicate } from '@/components/triplicate';
import { TEMPLATES } from '@/lib/templates';

export default function HomePage() {
  return (
    <div className="carbonless-page">
      <h1>PromptPal</h1>
      <p className="carbonless-intro">
        Fill in a reusable prompt. See the finished text and its Claude API call update as you type.
      </p>
      <Triplicate />
      <Link className="carbonless-cta" href="/builder">Open the builder</Link>

      <section className="template-ledger" aria-labelledby="start-heading">
        <div className="template-ledger-heading">
          <h2 id="start-heading">Start from a template</h2>
          <Link href="/templates">All {TEMPLATES.length} templates</Link>
        </div>
        <ul>
          {TEMPLATES.slice(0, 6).map((template) => (
            <li key={template.id}>
              <Link href={`/builder?template=${template.id}`}>
                <strong>{template.name}</strong>
                <span>{template.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
