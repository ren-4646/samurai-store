import Link from 'next/link';

// お問い合わせデータの型定義
interface Inquiry {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

interface InquiriesResponse {
  contacts: Inquiry[];
}


export default async function AdminInquiriesPage() {

  const res = await fetch(`${process.env.BASE_URL}/api/inquiries`, {
    cache: 'no-store'
  });


  const data: InquiriesResponse = await res.json();
  const inquiries = data.contacts;
  if (!Array.isArray(inquiries)) {
    console.error('お問い合わせの取得に失敗しました。');
    return <p className="text-center text-gray-500 text-lg py-10">お問い合わせの取得に失敗しました。</p>;
  }

  const tableStyle = 'px-5 py-3 border-b border-gray-300';

  return (
    <>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-center">お問い合わせ一覧</h1>
        <div className="flex justify-end mb-4">
          <Link href="/admin/products" className="bg-indigo-500 hover:bg-indigo-600 text-white py-2 px-4 rounded-sm font-semibold">
            商品一覧に戻る
          </Link>
        </div>

        <div className="shadow-lg rounded-lg overflow-hidden">
          <table className="min-w-full leading-normal">
            <thead>
              <tr className="bg-gray-200 text-gray-700 text-left">
                <th className={tableStyle}>ID</th>
                <th className={tableStyle}>氏名</th>
                <th className={tableStyle}>メールアドレス</th>
                <th className={tableStyle}>お問い合わせ内容</th>
                <th className={tableStyle}>送信日時</th>
                <th className={tableStyle}></th>
              </tr>
            </thead>
            <tbody>
              {inquiries.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`${tableStyle} text-center text-gray-500`}>
                    お問い合わせが見つかりませんでした。
                  </td>
                </tr>
              ) : (
                inquiries.map((inquiry) => (
                  <tr key={inquiry.id} className="hover:bg-gray-100">
                    <td className={tableStyle}>{inquiry.id}</td>
                    <td className={tableStyle}>{inquiry.name}</td>
                    <td className={tableStyle}>{inquiry.email}</td>
                    <td className={tableStyle}>{inquiry.message}</td>
                    <td className={tableStyle}>{new Date(inquiry.created_at).toLocaleDateString('ja-JP')}</td>
                    </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}