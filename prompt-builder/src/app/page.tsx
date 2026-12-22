import Link from 'next/link';
import { JsonLd } from '@/lib/jsonld';
import { SITE } from '@/lib/site';
import { Triplicate } from '@/components/triplicate';
import { TEMPLATES } from '@/lib/templates';

export default function HomePage() {
  return (
    <div className="carbonless-page">
      <JsonLd page={{ path: '/', name: SITE.name, description: SITE.description }} site />
      <h1>Build a reusable prompt.</h1>
      <p className="carbonless-intro">Fill in the fields. See the prompt and its API call update as you type.</p>
      <Triplicate />
      <Link className="carbonless-cta" href="/builder">
        Open the builder
      </Link>

      <section className="template-ledger" aria-labelledby="start-heading">
        <div className="template-ledger-heading">
          <h2 id="start-heading">Templates</h2>
          <Link href="/templates">Browse all templates</Link>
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
