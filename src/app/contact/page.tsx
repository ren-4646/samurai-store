'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// お問い合わせ登録ページ
export default function ContactRegisterPage()
{
  const router = useRouter();
   // エラーメッセージ
  const [errorMessage, setErrorMessage] = useState('');

  // フォーム送信時のイベントハンドラ
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');

    // フォームデータを生成
    const formData = new FormData(e.currentTarget);

    // 各入力データを取得
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const message = formData.get('message') as string;

    // 入力データのバリデーション
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMessage('すべての必須項目を入力してください。');
      return;
    }

    // お問い合わせ登録APIにPOSTリクエストを送信
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name,
            email,
            message,
        })
      });

      // 登録成功時はトップページへ
      if (res.ok) {
        router.push('/?submitted=1');
      } else {
        const data = await res.json();
        setErrorMessage(data.message || '登録に失敗しました。');
      }
    } catch {
      setErrorMessage('通信エラーが発生しました。');
    }
  };

    const inputStyle = 'w-full border border-gray-300 px-3 py-2 rounded-sm focus:ring-2 focus:ring-indigo-500';
    // ラベルの共通スタイル
    const labelStyle = "block font-bold mb-1";
    // バッジの共通スタイル
    const badgeStyle = "ml-2 px-2 py-0.5 bg-red-500 text-white text-xs font-semibold rounded-md";

  return (
    <main className="max-w-xl mx-auto py-10">
        <h1 className="text-center mb-6">お問い合わせ</h1>
        {errorMessage && (
            <p className="text-red-600 text-center mb-4">{errorMessage}</p>
        )}
        <a className="text-indigo-600 hover:underline" href="/">← トップページに戻る</a>
        <form
            onSubmit={handleSubmit}
            className="w-full space-y-6 p-8 bg-white shadow-lg rounded-xl"
        >
            <label className={labelStyle} htmlFor="name">
                氏名<span className={badgeStyle}>必須</span>
            </label>
            <input type="text" id="name" name="name" required
                className={inputStyle}
            />

            <label className={labelStyle} htmlFor="email">
                メールアドレス<span className={badgeStyle}>必須</span>
            </label>
            <input type="email" id="email" name="email" required
                className={inputStyle}
            />

            <label className={labelStyle} htmlFor="message">
                お問い合わせ内容
            </label>
            <textarea id="message" name="message" rows={5}
                className={inputStyle}
            />

            <button type="submit"
                className="w-1/2 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 rounded-sm"
            >
                登録
            </button>
        </form>
    </main>
  );
}