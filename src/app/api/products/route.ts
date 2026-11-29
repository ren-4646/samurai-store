import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { writeFile } from 'fs/promises';
import { executeQuery } from '@/lib/db';
import { type ProductData } from '@/types/product';

type Product = Omit<ProductData, 'description'>;

// 全商品のデータを取得
export async function GET(request: NextRequest) {
  try{
    const { searchParams } = new URL(request.url);

    let page = Number(searchParams.get('page') || '1');
    let perPage = Number(searchParams.get('perPage') || '16');

    page = Math.max(1, Math.min(page, 1000));
    perPage = Math.max(1, Math.min(perPage, 100));

    const offset = (page - 1) * perPage;

    const sort = searchParams.get('sort') ?? 'new';

    let order = '';
    switch (sort) {
      case 'priceAsc': // 価格が安い順
        order = 'ORDER BY p.price ASC';
        break;
      case 'new': // 新着順
      default:
        order = 'ORDER BY p.created_at DESC';
        break;
    }

    const keyword = searchParams.get('keyword')?.trim() || '';
    const where = keyword
      ? 'WHERE (p.name LIKE ? OR p.description LIKE ?)'
      : '';

    const whereParams = keyword
      ? [`%${keyword}%`, `%${keyword}%`]
      : [];

    const productsParams = [...whereParams, perPage, offset];
    const countParams = [...whereParams];


    const [products, totalItemsResult] = await Promise.all([
        executeQuery<Product[]>(`
          SELECT
            p.id,
            p.name,
            p.price,
            p.stock,
            p.image_url,
            p.updated_at,
            COALESCE(ROUND(AVG(r.score), 1), 0) AS review_avg,
            COALESCE(COUNT(r.id), 0) AS review_count
          FROM products AS p
          LEFT JOIN reviews AS r ON p.id = r.product_id
          ${where}
          GROUP BY
            p.id, p.name, p.price, p.stock, p.image_url, p.updated_at
          ${order}
          LIMIT ?
          OFFSET ?
          ;`, productsParams
        ),
        executeQuery<{ count: number }>(`
          SELECT COUNT(*) AS count
          FROM products AS p
          ${where}
      ;`, countParams )
    ]);

    const totalItems = totalItemsResult[0].count;
    const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

    return NextResponse.json({
      products,
      pagination: { currentPage: page, perPage, totalItems, totalPages }
    });

  } catch (error) {
    console.error('商品取得エラー：', error);
    return NextResponse.json(
      { message: 'サーバーエラーが発生しました。' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // 画像ファイルを含むフォームデータを取得
    const formData = await request.formData();
    const name = formData.get('name')?.toString().trim() || '';
    const file = formData.get('imageFile') as File;
    const description = formData.get('description')?.toString().trim() || '商品の説明がありません。';
    const price = Number(formData.get('price'));
    const stock = Number(formData.get('stock'));
    const isFeatured = formData.get('isFeatured') === 'on';

    // 入力値のバリデーション
    if (!name?.trim() || !file || isNaN(price) || isNaN(stock)) {
      return NextResponse.json({ message: '必須項目が不足しています。' }, { status: 400 });
    }

    // 拡張子を安全に取得
    const ext = file.name.split('.').pop();
    if (!ext || !['jpg', 'jpeg', 'png'].includes(ext.toLowerCase())) {
      return NextResponse.json({ message: '対応していないファイル形式です。' }, { status: 400 });
    }

    // 重複しないファイル名を生成
    const timestamp = Date.now(); // 現在の日付
    const random = Math.floor(Math.random() * 10000); // 0～9999の乱数
    const fileName = `${timestamp}_${random}.${ext}`; // ファイル名を構築

    // 保存先のファイルパスを構築
    const filePath = path.join(process.cwd(), 'public/uploads', fileName);

    // ファイルを保存
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);

    // 商品情報をproductsテーブルに追加
    await executeQuery(`
      INSERT INTO products (name, image_url, description, price, stock, is_featured)
      VALUES (?, ?, ?, ?, ?, ?);
    `, [name, fileName, description, price, stock, isFeatured ? 1 : 0]);

    return NextResponse.json({ message: '商品を登録しました。' }, { status: 201 });
  } catch (err) {
    console.error('商品登録エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}