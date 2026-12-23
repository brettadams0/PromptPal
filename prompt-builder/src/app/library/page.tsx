import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { SavedList } from '@/components/library/saved-list';

export const metadata: Metadata = {
  ...pageMeta('/library', 'Saved prompts', 'Prompts you have saved in this browser.'),
  robots: { index: false, follow: false },
};

export default function LibraryPage() {
  return (
    <div className="container-page py-10">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight">Saved prompts</h1>
        <p className="text-muted-foreground mt-2">Prompts saved in this browser.</p>
      </header>
      <SavedList />
    </div>
  );
}
