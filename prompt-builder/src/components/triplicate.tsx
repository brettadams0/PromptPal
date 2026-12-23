'use client';

import { useState } from 'react';
import { compile } from '@/lib/compile';
import { DEFAULT_MODEL, exportPrompt } from '@/lib/export';
import { DEMO } from '@/lib/specimen';

export function Triplicate() {
  const [values, setValues] = useState(DEMO.values);
  const { prompt, system, diagnostics } = compile({ ...DEMO, values });
  const api = exportPrompt('json', { system: system.text, prompt: prompt.text, model: DEFAULT_MODEL });
  const quotedPrompt = JSON.stringify(prompt.text);
  const promptStart = api.lastIndexOf(quotedPrompt);
  // The prompt is the final JSON string. Escape each span as JSON for display,
  // keeping the export's quotes and surrounding request structure intact.
  const request = (
    <pre className="sheet-code" data-sheet-api>
      {api.slice(0, promptStart + 1)}
      {prompt.segments.map((segment, index) => {
        const text = JSON.stringify(segment.text).slice(1, -1);
        return segment.kind === 'value' ? <u key={index}>{text}</u> : text;
      })}
      {api.slice(promptStart + quotedPrompt.length - 1)}
    </pre>
  );

  return (
    <div className="triplicate" data-ba-stage>
      <section className="carbon-sheet sheet-template" aria-labelledby="sheet-template-heading">
        <h2 id="sheet-template-heading" className="sheet-heading">
          1 Template
        </h2>
        <p className="sheet-caption">Edit any field.</p>
        <div className="sheet-fields">
          {DEMO.variables.map((field) => {
            const { name } = field;
            const control = {
              id: `specimen-${name}`,
              value: values[name],
              onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                setValues({ ...values, [name]: event.target.value }),
            };
            return (
              <div key={name}>
                <label htmlFor={control.id}>{field.label}</label>
                {field.type === 'textarea' ? <textarea {...control} rows={2} /> : <input {...control} />}
              </div>
            );
          })}
        </div>
      </section>

      <section className="carbon-sheet sheet-output" aria-labelledby="sheet-output-heading">
        <h2 id="sheet-output-heading" className="sheet-heading">
          2 Output
        </h2>
        <p className="sheet-caption">The finished prompt, with your values underlined.</p>
        <pre className="sheet-code" data-sheet-output>
          {prompt.segments.map((segment, index) =>
            segment.kind === 'value' ? <u key={index}>{segment.text}</u> : segment.text,
          )}
        </pre>
        <div className="sheet-checks" aria-live="polite">
          {diagnostics.map((diagnostic, index) => (
            <p key={index}>
              <strong className="capitalize">{diagnostic.severity}</strong> {diagnostic.message}
            </p>
          ))}
        </div>
      </section>

      <section className="carbon-sheet sheet-api sheet-api-desktop" aria-labelledby="sheet-api-heading">
        <h2 id="sheet-api-heading" className="sheet-heading">
          3 API call
        </h2>
        <p className="sheet-caption">The same prompt as a Claude API request.</p>
        {request}
      </section>
      <details className="carbon-sheet sheet-api sheet-api-mobile">
        <summary className="sheet-heading">3 API call</summary>
        {request}
      </details>
    </div>
  );
}
