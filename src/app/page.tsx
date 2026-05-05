import Link from 'next/link';
import { dramas, categories, getRankingDramas } from '@/lib/data';
import DramaCard from '@/components/DramaCard';

export default function Home() {
  const featuredDramas = dramas.slice(0, 8);
  const rankingByViews = getRankingDramas('views', 10);
  const rankingByRating = getRankingDramas('rating', 10);

  const formatNumber = (num: number): string => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + '万';
    }
    return num.toString();
  };

  return (
    <div className="min-h-screen">
      <section className="relative h-96 bg-gradient-to-r from-primary-700 to-primary-500 overflow-hidden">
        <div className="absolute inset-0 bg-black/30"></div>
        <div className="relative max-w-7xl mx-auto px-4 h-full flex items-center">
          <div className="text-white max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">追剧吧</h1>
            <p className="text-xl mb-6 text-white/90">
              海量影视资源，随时随地追你所爱
            </p>
            <div className="flex gap-4">
              <Link
                href="/category"
                className="px-6 py-3 bg-white text-primary-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                立即探索
              </Link>
              <Link
                href="/ranking"
                className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-lg font-semibold hover:bg-white/30 transition-colors border border-white/30"
              >
                查看排行
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute right-0 top-0 w-1/2 h-full hidden lg:block">
          <div className="absolute inset-0 bg-gradient-to-l from-transparent to-primary-600"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="grid grid-cols-2 gap-4 transform rotate-12 opacity-50">
              {featuredDramas.slice(0, 4).map((drama) => (
                <div key={drama.id} className="w-32 h-48 bg-white/20 rounded-lg overflow-hidden">
                  <img
                    src={drama.thumbnail}
                    alt={drama.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-800">热门推荐</h2>
          <Link
            href="/category"
            className="text-primary-500 hover:text-primary-600 font-medium"
          >
            查看更多 →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {featuredDramas.map((drama) => (
            <DramaCard key={drama.id} drama={drama} />
          ))}
        </div>
      </section>

      <section className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">
                  <span className="text-orange-500 mr-2">🔥</span>播放量排行
                </h2>
                <Link
                  href="/ranking"
                  className="text-sm text-primary-500 hover:text-primary-600"
                >
                  更多排行
                </Link>
              </div>
              <div className="space-y-3">
                {rankingByViews.slice(0, 5).map((drama, index) => (
                  <Link
                    key={drama.id}
                    href={`/drama/${drama.id}`}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <span className={`text-2xl font-bold w-8 text-center ${index < 3 ? 'text-primary-500' : 'text-gray-400'}`}>
                      {index + 1}
                    </span>
                    <div className="w-16 h-20 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={drama.thumbnail}
                        alt={drama.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-800 truncate">{drama.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {formatNumber(drama.views)}播放
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">
                  <span className="text-yellow-500 mr-2">⭐</span>评分排行
                </h2>
                <Link
                  href="/ranking"
                  className="text-sm text-primary-500 hover:text-primary-600"
                >
                  更多排行
                </Link>
              </div>
              <div className="space-y-3">
                {rankingByRating.slice(0, 5).map((drama, index) => (
                  <Link
                    key={drama.id}
                    href={`/drama/${drama.id}`}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <span className={`text-2xl font-bold w-8 text-center ${index < 3 ? 'text-primary-500' : 'text-gray-400'}`}>
                      {index + 1}
                    </span>
                    <div className="w-16 h-20 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={drama.thumbnail}
                        alt={drama.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-800 truncate">{drama.title}</h3>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-yellow-500">★</span>
                        <span className="text-sm font-semibold text-gray-700">{drama.rating}</span>
                        <span className="text-xs text-gray-400 ml-2">
                          {formatNumber(drama.likes)}人想看
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-800">快速分类</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {categories.filter(c => c.slug !== 'all').map((category) => (
            <Link
              key={category.id}
              href={`/category?cat=${category.slug}`}
              className="p-6 bg-gradient-to-br from-primary-50 to-white rounded-xl border border-primary-100 text-center hover:shadow-md transition-all group"
            >
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-primary-500 transition-colors">
                <svg className="w-6 h-6 text-primary-500 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"
                  />
                </svg>
              </div>
              <span className="font-medium text-gray-700">{category.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
