import { ImageResponse } from 'next/og';
import { compile } from '@/lib/compile';
import { DEFAULT_MODEL, exportPrompt } from '@/lib/export';
import { DEMO } from '@/lib/specimen';

export const alt = 'PromptPal’s three sheets showing template fields, compiled output, and a Claude API request';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  const { system, prompt } = compile(DEMO);
  const sheets = [
    {
      title: '1 TEMPLATE',
      background: '#FFFFFF',
      lines: DEMO.variables.map(({ name, label }) => `${label}\n${DEMO.values[name]}`),
    },
    { title: '2 OUTPUT', background: '#FFF1A8', lines: [prompt.text] },
    {
      title: '3 API CALL',
      background: '#FBD3DC',
      lines: [exportPrompt('json', { system: system.text, prompt: prompt.text, model: DEFAULT_MODEL })],
    },
  ];

  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        padding: 64,
        background: '#D3E4F1',
        color: '#14263A',
      }}
    >
      <div style={{ display: 'flex', flexShrink: 0, fontSize: 64, fontWeight: 700, marginBottom: 28 }}>PromptPal</div>
      <div style={{ display: 'flex', alignItems: 'flex-start', height: 400, overflow: 'hidden' }}>
        {sheets.map(({ title, background, lines }, index) => (
          <div
            key={title}
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: 364,
              marginLeft: index ? -10 : 0,
              marginTop: index * 24,
              padding: 24,
              border: '1px solid #66798D',
              background,
            }}
          >
            <div
              style={{
                display: 'flex',
                fontSize: 18,
                fontWeight: 700,
                paddingBottom: 12,
                borderBottom: '1px solid #66798D',
              }}
            >
              {title}
            </div>
            {lines.map((line) => (
              <div
                key={line}
                style={{
                  display: 'flex',
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'break-word',
                  fontSize: 18,
                  marginTop: 14,
                }}
              >
                {line}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>,
    size,
  );
}
