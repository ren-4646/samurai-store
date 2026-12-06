'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type FavoriteControlsProps = {
    productId: number;
    initIsFavorite: boolean;
    loggedIn : boolean;
};

// お気に入り制御用コンポーネント（商品詳細ページ専用）
export default function FavoriteControls({ productId, initIsFavorite, loggedIn }: FavoriteControlsProps) {

    const router = useRouter();
    const [isFavorite, setIsFavorite] = useState(initIsFavorite);
    const [disabled, setDisabled] = useState(false);

    const handleFavoriteToggle = async () => {
        // ログインしていない場合はログイン画面へ
        if (!loggedIn) {
            router.push('/login');
            return;
        }
        // 処理終了までリンクを無効化する
        setDisabled(true);
        try {
            // お気に入り追加有無に応じて、POSTまたはDELETEリクエストを送信する
            const res = isFavorite
                // お気に入り解除：DELETE
                ? await fetch(`/api/favorites/${productId}`, {
                      method: 'DELETE',
                  })
                // お気に入り追加：POST
                : await fetch('/api/favorites', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ product_id: productId }),
                  });
            if(res.ok) {
                setIsFavorite(!isFavorite); // お気に入りリンクを反対のお気に入り状態に切り替える
                router.refresh();
            } else {
                const data = await res.json();
                console.error('お気に入り切替エラー：', data.message);
            }
        } catch (error) {
            console.error('お気に入り切替エラー：', error);
        } finally {
            setDisabled(false); // リンクを有効化に戻す
        }
    };

    const badgeStyle = "text-teal-800 hover:underline cursor-pointer font-sans disabled:opacity-50 disabled:cursor-not-allowed";

    return (
        <button className={badgeStyle}
            onClick={handleFavoriteToggle} disabled={disabled}>
                {isFavorite ? '♥ お気に入り解除' : '♡ お気に入り追加'}
        </button>
    );
}