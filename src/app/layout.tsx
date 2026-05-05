import type { Metadata } from 'next';
import './globals.css';
import Navigation from '@/components/Navigation';
import AuthProviderWrapper from '@/components/AuthProviderWrapper';

export const metadata: Metadata = {
  title: '追剧吧 - 影视追剧网站',
  description: '一个功能丰富的影视追剧网站，支持分类筛选、热门排行、收藏剧集、观看历史记录等功能',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gray-50">
        <AuthProviderWrapper>
          <Navigation />
          <main className="pt-16">
            {children}
          </main>
          <footer className="bg-gray-800 text-white py-8 mt-12">
            <div className="max-w-7xl mx-auto px-4 text-center">
              <p className="text-gray-400">© 2024 追剧吧 - 影视追剧网站</p>
              <p className="text-gray-500 text-sm mt-2">本网站仅供学习演示使用</p>
            </div>
          </footer>
        </AuthProviderWrapper>
      </body>
    </html>
  );
}
