import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';

type Contact = {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: Date;
};

export async function GET(request: NextRequest) {
  try{

    const contacts = await executeQuery<Contact[]>(`
        SELECT
            id,
            name,
            email,
            message,
            created_at
        FROM inquiries
        ORDER BY created_at DESC;
    `);

    return NextResponse.json({ contacts });

  } catch (error) {
    console.error('お問い合わせ取得エラー：', error);
    return NextResponse.json(
      { message: 'サーバーエラーが発生しました。' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
    try {

        const { name, email, message } = await request.json();
        if (!name?.trim() || !email?.trim() || !message?.trim()) {
            return NextResponse.json(
                { message: 'すべての項目を入力してください。' },
                { status: 400 });
        }

        await executeQuery(`
            INSERT INTO inquiries (name, email, message)
            VALUES (?, ?, ?);
            `, [name, email, message]
        );

        return NextResponse.json({ message: 'お問い合わせを送信しました。ご返信までしばらくお待ちください。' });
    } catch (err) {
        console.error('お問い合わせ送信エラー：', err);
        return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
    }
}