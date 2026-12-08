import PostList from '../../components/PostList/PostList';

export const revalidate = 300;

export default function Home() {
  return <PostList />;
}
