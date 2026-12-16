import type { Metadata } from 'next';
import { StaticPage } from '@/components/store/StaticPage';
import { CONTENT_PAGES } from '@/lib/content/pages';

const page = CONTENT_PAGES['politica-de-privacidade'];

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: `/${page.slug}` },
  openGraph: { title: page.title, description: page.description, url: `/${page.slug}` },
};

export default function Page() {
  return <StaticPage page={page} />;
}
