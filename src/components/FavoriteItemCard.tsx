'use client';

import { useCart } from '@/hooks/useCart';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export type FavoriteProduct = {
    id: string;
    name: string;
    price: number;
    image_url: string;
};

type FavoriteCardProps = {
    product: FavoriteProduct;
};

export default function FavoriteItemCard({ product }: FavoriteCardProps) {
    const router = useRouter();
    const { addItem, isInCart } = useCart();
    // 解除処理中の商品ID
    const [removing, setRemoving] = useState(false);

    const isAdded = isInCart(product.id);

    // カートに1つ追加する
    const handleAddToCart = () => {
        const finalImageUrl = product.image_url ? `/uploads/${product.image_url}` : '/images/no-image.jpg';
        addItem({ id: product.id, title: product.name, price: product.price, imageUrl: finalImageUrl });
    };
    // お気に入り解除処理
    const handleRemoveFavorite = async () => {
        if (!window.confirm('本当にお気に入りから削除しますか？')) {
            return; // キャンセルされた場合は何もしない
        }
        setRemoving(true);
        try {
            const res = await fetch(`/api/favorites/${product.id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                router.refresh();
            } else {
                const data = await res.json();
                console.error('お気に入り解除エラー：', data.message);
            }
        } catch (error) {
            console.error('お気に入り解除エラー：', error);
        } finally {
            setRemoving(false);
        }
    };

    return (
        <div className="flex items-center gap-6 border border-gray-200 rounded-lg p-6 shadow-sm bg-white">
            <div className="flex-shrink-0">
            <Link href={`/products/${product.id}`}>
                <Image
                    src={product.image_url ? `/uploads/${product.image_url}` : '/images/no-image.jpg'}
                    alt={product.name}
                    width={120}
                    height={120}
                    className="object-contain mb-4"
                />
            </Link>
            </div>
            <div className="flex-1 flex flex-col justify-between gap-4">
                <h2 className="text-xl">{product.name}</h2>
                <p className="text-indigo-600 font-bold text-lg">
                ¥{product.price.toLocaleString()}
                <span className="text-base font-normal text-gray-500">（税込）</span>
                </p>
            </div>
            <div className="flex flex-col items-end gap-8">
                <button
                    type="button"
                    className="py-2 px-4 rounded-sm min-w-[150px] bg-indigo-500 hover:bg-indigo-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={handleAddToCart}
                    disabled={isAdded}
                >
                    {isAdded ? '追加済み' : 'カートに追加'}
                </button>
                <button
                    type="button"
                    className="py-2 px-4 rounded-sm min-w-[150px] bg-rose-500 hover:bg-rose-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={handleRemoveFavorite}
                    disabled={removing}
                >
                    お気に入り解除
                </button>
            </div>
        </div>
  );
}