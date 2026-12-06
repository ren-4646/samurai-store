import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';
import { AuthUser, getAuthUser } from '@/lib/auth';

type FavoriteProduct = {
  id: string;
  name: string;
  price: number;
  image_url: string;
};

// お気に入りデータ全件取得
export async function GET(request: NextRequest) {
  try{

    const user: AuthUser | null = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    const favorites = await executeQuery<FavoriteProduct[]>(`
        SELECT
          p.id,
          p.name,
          p.price,
          p.image_url
        FROM favorites f
        JOIN products p ON f.product_id = p.id
        WHERE f.user_id = ?
        ORDER BY f.created_at DESC
    `, [user.userId]);

    return NextResponse.json({ favorites });

  } catch (error) {
      console.error('お気に入り取得エラー：', error);
      return NextResponse.json(
        { message: 'サーバーエラーが発生しました。' },
        { status: 500 }
    );
  }
}

// お気に入りデータ登録
export async function POST(request: NextRequest) {

  // ログインユーザーを取得
  const user: AuthUser | null = await getAuthUser();
  if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
  }

  try {

      const { product_id } = await request.json();
      // 送信されたお気に入りデータをfavoritesテーブルに登録する
      // 登録済みの場合は登録をスキップし、成功扱いとする
      await executeQuery(`
          INSERT IGNORE INTO favorites (product_id, user_id)
          VALUES (?, ?);
          `, [product_id, user.userId]
      );

      return NextResponse.json({ message: 'お気に入りに追加しました。' });

  } catch (err) {
      console.error('お気に入り送信エラー：', err);
      return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}