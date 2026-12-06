import Link from 'next/link';
import { redirect } from 'next/navigation';
import FavoriteItemCard, { FavoriteProduct } from '@/components/FavoriteItemCard';
import { cookies } from 'next/headers';


export default async function FavoritesPage() {

  const cookieStore = await cookies();

  const res = await fetch(`${process.env.BASE_URL}/api/favorites/`, {
    headers: { cookie: cookieStore.toString() },
    cache: 'no-store'
  });

  if (!res.ok) {
    console.error('お気に入り一覧の取得に失敗しました。');
  }
  const { favorites }: { favorites: FavoriteProduct[] } = await res.json();

  return (
    <main className="container mx-auto px-4 py-8">
      <a className="text-indigo-600 hover:underline" href="/account">← マイページに戻る</a>
      <h1 className="text-center mb-6">お気に入り一覧</h1>
      {favorites.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-600">お気に入りに商品がありません。</p>
        </div>
      ) : (
        <>
          <div className="flex flex-col space-y-6">
            {favorites.map((product: FavoriteProduct) => (
              <FavoriteItemCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}