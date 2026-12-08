// Landscape viewports page through the legacy grid here; portrait viewports see
// the full slide row at any of these URLs. This route renders instead of
// redirecting: `/` used to permanently redirect to /page/1, which browsers cache.
// The page number is validated in layout.js.
import PostList from '../../../components/PostList/PostList';

export const revalidate = 300;

export default async function LegacyPage({ params }) {
  const { page } = await params;
  return <PostList page={Number(page)} />;
}
