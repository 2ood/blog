import { notFound } from 'next/navigation';
import { getTotalPages } from '../../../components/PostList/PostList';
import { getListedPosts } from '../../../lib/notion';

// The page-number check lives here, outside the loading.js Suspense boundary,
// so out-of-range or malformed pages get a real 404 instead of a streamed 200.
export default async function LegacyPageLayout({ children, params }) {
  const { page: raw } = await params;
  const page = Number(raw);
  const totalPages = getTotalPages((await getListedPosts()).length);
  if (!/^\d+$/.test(raw) || page < 1 || page > totalPages) notFound();
  return children;
}
