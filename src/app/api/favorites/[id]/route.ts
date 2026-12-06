import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';
import { AuthUser, getAuthUser } from '@/lib/auth';

type Favorite = {
  id: number;
  user_id: number;
  product_id: number;
  created_at: Date;
};

// 指定IDのお気に入りデータを取得
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const productId = parseInt(id, 10);

  try {
    const user: AuthUser | null = await getAuthUser();

    if (!user) {
        return NextResponse.json( { message: 'ログインしてください。' }, { status: 401 });
    }

    // 商品IDとログイン者のユーザーIDに紐づくお気に入りデータが存在するかチェック
    const result = await executeQuery<{ 1: number }[]>(
      'SELECT 1 FROM favorites WHERE product_id = ? AND user_id = ? LIMIT 1;',
      [productId, user.userId]
    );

    // お気に入りが見つかった場合：true
    // お気に入りが見つからなかった場合：false
    return NextResponse.json({ result: result.length > 0 });
  } catch (error) {

    console.error('お気に入り取得エラー：', error);
    return NextResponse.json( { message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}

export async function DELETE(
  request:NextRequest,
  context: { params: Promise<{ id: string}>}
) {
  const { id } = await context.params;
  const productId = parseInt(id, 10);

  try {
    const user: AuthUser | null = await getAuthUser();
    if (!user) {
        return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    const existing = await executeQuery<Favorite>(
      'SELECT * FROM favorites WHERE product_id = ? and user_id = ?;',
      [productId, user.userId]
    );

    if(existing.length === 0) {
      return NextResponse.json({ message: 'お気に入りが見つかりませんでした。' }, { status: 404 });
    }

    // 指定されたIDのお気に入りデータをfavoritesテーブルから削除する。
    await executeQuery(
      'DELETE FROM favorites WHERE product_id = ? and user_id = ?;',
      [productId, user.userId]
    );

    return NextResponse.json({ message: 'お気に入りを削除しました。' }, { status: 200 });
  }
  catch (err) {
    console.error('お気に入り削除エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}