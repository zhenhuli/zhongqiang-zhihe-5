import { Category, Drama, Favorite, PlayHistory } from '@/types';

const isBrowser = typeof window !== 'undefined';

const generateId = (): string => {
  return Math.random().toString(36).substring(2, 15);
};

const FAVORITES_KEY = 'drama_tracker_favorites';
const HISTORY_KEY = 'drama_tracker_history';

let inMemoryFavorites: Favorite[] = [];
let inMemoryPlayHistory: PlayHistory[] = [];

const saveFavoritesToStorage = (favorites: Favorite[]): void => {
  if (isBrowser) {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch (e) {
      console.error('Failed to save favorites:', e);
    }
  }
  inMemoryFavorites = favorites;
};

const loadFavoritesFromStorage = (): Favorite[] => {
  if (isBrowser) {
    try {
      const data = localStorage.getItem(FAVORITES_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        inMemoryFavorites = parsed.map((f: any) => ({
          ...f,
          createdAt: new Date(f.createdAt)
        }));
        return inMemoryFavorites;
      }
    } catch (e) {
      console.error('Failed to load favorites:', e);
    }
  }
  return inMemoryFavorites;
};

const savePlayHistoryToStorage = (history: PlayHistory[]): void => {
  if (isBrowser) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save play history:', e);
    }
  }
  inMemoryPlayHistory = history;
};

const loadPlayHistoryFromStorage = (): PlayHistory[] => {
  if (isBrowser) {
    try {
      const data = localStorage.getItem(HISTORY_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        inMemoryPlayHistory = parsed.map((h: any) => ({
          ...h,
          watchedAt: new Date(h.watchedAt)
        }));
        return inMemoryPlayHistory;
      }
    } catch (e) {
      console.error('Failed to load play history:', e);
    }
  }
  return inMemoryPlayHistory;
};

// 分类数据
export const categories: Category[] = [
  { id: '1', name: '全部', slug: 'all' },
  { id: '2', name: '剧情', slug: 'drama' },
  { id: '3', name: '爱情', slug: 'romance' },
  { id: '4', name: '喜剧', slug: 'comedy' },
  { id: '5', name: '动作', slug: 'action' },
  { id: '6', name: '科幻', slug: 'sci-fi' },
  { id: '7', name: '悬疑', slug: 'mystery' },
  { id: '8', name: '古装', slug: 'ancient' },
];

// 生成剧集
const generateEpisodes = (dramaId: string, count: number, season: number = 1): Drama['episodes'] => {
  return Array.from({ length: count }, (_, i) => ({
    id: generateId(),
    dramaId,
    season,
    episodeNumber: i + 1,
    title: `第${i + 1}集`,
    duration: '45:00',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=TV%20show%20episode%20thumbnail%20dramatic%20scene&image_size=square_hd',
    videoUrl: `https://example.com/video/${dramaId}/${season}/${i + 1}.mp4`,
  }));
};

// 影视数据
export const dramas: Drama[] = [
  {
    id: 'd1',
    title: '山河令',
    description: '讲述了天窗首领周子舒为求自由，不惜以生命为代价退出组织，命不久矣之际遇上一心灭门之祸的温客行，两人因卷入江湖纷争相识相知，最终成为彼此救赎的故事。一场阴谋，两个知己，五块宝藏拼图，廿载恩怨，千百年的江湖梦让两人的命运紧紧联系在一起。',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20ancient%20costume%20drama%20Wuxia%20swordsmen%20romantic%20poster&image_size=portrait_4_3',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Wuxia%20drama%20epic%20battle%20scene%20cinematic&image_size=landscape_16_9',
    rating: 8.6,
    year: 2021,
    region: '中国大陆',
    categories: ['ancient', 'drama', 'romance'],
    status: 'completed',
    totalEpisodes: 36,
    currentEpisodes: 36,
    director: '成志超',
    cast: ['张哲瀚', '龚俊', '周也', '马闻远'],
    episodes: generateEpisodes('d1', 36),
    views: 15200000,
    likes: 890000,
    createdAt: new Date('2021-02-22'),
    updatedAt: new Date('2021-03-23'),
  },
  {
    id: 'd2',
    title: '沉默的真相',
    description: '一起看似简单的自杀案，背后隐藏着一个不可告人的巨大秘密，为了揭开这个秘密，一群人历经七载，付出无数代价，甚至赌上性命。一个曾有大好前途，四平八稳的检察官江阳，但因受贿贪污，坐牢三年，再次出现在公众视野里竟是他出现在行李箱里的蜷缩的尸体。',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20crime%20mystery%20thriller%20drama%20poster%20dark%20moody&image_size=portrait_4_3',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=crime%20investigation%20police%20detective%20cinematic%20scene&image_size=landscape_16_9',
    rating: 9.0,
    year: 2020,
    region: '中国大陆',
    categories: ['mystery', 'drama'],
    status: 'completed',
    totalEpisodes: 12,
    currentEpisodes: 12,
    director: '陈奕甫',
    cast: ['廖凡', '白宇', '谭卓', '宁理'],
    episodes: generateEpisodes('d2', 12),
    views: 8900000,
    likes: 650000,
    createdAt: new Date('2020-09-16'),
    updatedAt: new Date('2020-09-24'),
  },
  {
    id: 'd3',
    title: '庆余年',
    description: '范闲十五岁的时候，父亲范建及监察院院长陈萍萍派用毒高手费介教他识毒用毒和武功，四年后范闲武力已属上乘。在破解了一场投毒事件后，他带着危机感和对真相的探索前赴京都。在见识了京都的繁华后，他在与各方势力的周旋中坚守正义，最终走上了一条充满挑战的道路。',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20historical%20fantasy%20drama%20royal%20court%20intrigue%20poster&image_size=portrait_4_3',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ancient%20Chinese%20palace%20court%20drama%20cinematic%20scene&image_size=landscape_16_9',
    rating: 7.9,
    year: 2019,
    region: '中国大陆',
    categories: ['ancient', 'drama', 'action'],
    status: 'ongoing',
    totalEpisodes: 46,
    currentEpisodes: 46,
    director: '孙皓',
    cast: ['张若昀', '李沁', '陈道明', '吴刚'],
    episodes: generateEpisodes('d3', 46),
    views: 23000000,
    likes: 1200000,
    createdAt: new Date('2019-11-26'),
    updatedAt: new Date('2020-01-02'),
  },
  {
    id: 'd4',
    title: '你是我的荣耀',
    description: '讲述了人气女星乔晶晶在游戏中与曾经的高中同学于途意外重逢后发生的故事。乔晶晶是人气女星，也是航天人于途是航空航天设计师，两人于十年后再次相遇，开启了一段浪漫治愈的暖爱之旅。',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20modern%20romance%20drama%20celebrity%20love%20story%20poster&image_size=portrait_4_3',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20romantic%20couple%20city%20lights%20cinematic%20scene&image_size=landscape_16_9',
    rating: 6.9,
    year: 2021,
    region: '中国大陆',
    categories: ['romance', 'drama'],
    status: 'completed',
    totalEpisodes: 32,
    currentEpisodes: 32,
    director: '王之',
    cast: ['迪丽热巴', '杨洋', '潘粤明', '胡可'],
    episodes: generateEpisodes('d4', 32),
    views: 18500000,
    likes: 980000,
    createdAt: new Date('2021-07-26'),
    updatedAt: new Date('2021-08-30'),
  },
  {
    id: 'd5',
    title: '开端',
    description: '游戏架构师肖鹤云和在校大学生李诗情在遭遇公交车爆炸后死而复生，于公交车出事的时间段内不断经历时间循环，从下车自救到打破隔阂并肩作战，努力阻止爆炸、寻找真相的故事。',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20time%20loop%20thriller%20drama%20bus%20explosion%20mystery%20poster&image_size=portrait_4_3',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=bus%20time%20loop%20suspense%20thriller%20cinematic%20scene&image_size=landscape_16_9',
    rating: 7.9,
    year: 2022,
    region: '中国大陆',
    categories: ['mystery', 'drama', 'sci-fi'],
    status: 'completed',
    totalEpisodes: 15,
    currentEpisodes: 15,
    director: '孙墨龙、刘洪源',
    cast: ['白敬亭', '赵今麦', '刘奕君', '刘涛'],
    episodes: generateEpisodes('d5', 15),
    views: 12000000,
    likes: 720000,
    createdAt: new Date('2022-01-11'),
    updatedAt: new Date('2022-01-25'),
  },
  {
    id: 'd6',
    title: '人世间',
    description: '该剧根据梁晓声创作的同名小说改编，该剧以北方城市的一个平民社区光字片为背景，讲述了周家三兄妹周秉义、周蓉、周秉昆等十几位平民子弟在近五十年时间内所经历的跌宕起伏的人生故事。',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20family%20drama%20life%20story%20nostalgic%20period%20drama%20poster&image_size=portrait_4_3',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=family%20life%201970s%20China%20nostalgic%20cinematic%20scene&image_size=landscape_16_9',
    rating: 8.1,
    year: 2022,
    region: '中国大陆',
    categories: ['drama'],
    status: 'completed',
    totalEpisodes: 58,
    currentEpisodes: 58,
    director: '李路',
    cast: ['雷佳音', '辛柏青', '宋佳', '殷桃'],
    episodes: generateEpisodes('d6', 58),
    views: 21000000,
    likes: 1100000,
    createdAt: new Date('2022-01-28'),
    updatedAt: new Date('2022-03-01'),
  },
  {
    id: 'd7',
    title: '狂飙',
    description: '讲述了以刑警安欣为代表的正义力量，与以黑恶势力高启强为首的犯罪集团展开长达二十余年的正邪较量，展现了扫黑除恶专项斗争的长期性、复杂性、艰巨性。',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20crime%20gangster%20drama%20police%20vs%20criminal%20poster&image_size=portrait_4_3',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=gangster%20crime%20drama%20police%20investigation%20cinematic%20scene&image_size=landscape_16_9',
    rating: 8.5,
    year: 2023,
    region: '中国大陆',
    categories: ['drama', 'action', 'mystery'],
    status: 'completed',
    totalEpisodes: 39,
    currentEpisodes: 39,
    director: '徐纪周',
    cast: ['张译', '张颂文', '李一桐', '张志坚'],
    episodes: generateEpisodes('d7', 39),
    views: 28000000,
    likes: 1500000,
    createdAt: new Date('2023-01-14'),
    updatedAt: new Date('2023-02-01'),
  },
  {
    id: 'd8',
    title: '去有风的地方',
    description: '讲述了辞职后来云南短住的许红豆，在邂逅了放弃高薪工作回乡创业的谢之遥，还有一群来自不同城市、有着各自故事的租客，在风景如画的大理，他们彼此陪伴，共同生活，并且在生活中获得治愈与成长的故事。',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20romance%20drama%20Yunnan%20Dali%20peaceful%20life%20poster&image_size=portrait_4_3',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Yunnan%20Dali%20beautiful%20scenery%20peaceful%20life%20cinematic&image_size=landscape_16_9',
    rating: 8.6,
    year: 2023,
    region: '中国大陆',
    categories: ['romance', 'drama'],
    status: 'completed',
    totalEpisodes: 40,
    currentEpisodes: 40,
    director: '丁梓光',
    cast: ['刘亦菲', '李现', '胡冰卿', '牛骏峰'],
    episodes: generateEpisodes('d8', 40),
    views: 16000000,
    likes: 920000,
    createdAt: new Date('2023-01-03'),
    updatedAt: new Date('2023-02-02'),
  },
];

export const currentUserId = 'user_001';

export const getDramaById = (id: string): Drama | undefined => {
  return dramas.find(drama => drama.id === id);
};

export const getDramasByCategory = (categorySlug: string, page: number = 1, pageSize: number = 12) => {
  let filteredDramas = dramas;
  
  if (categorySlug !== 'all') {
    filteredDramas = dramas.filter(drama => drama.categories.includes(categorySlug));
  }
  
  const total = filteredDramas.length;
  const totalPages = Math.ceil(total / pageSize);
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  
  return {
    dramas: filteredDramas.slice(startIndex, endIndex),
    total,
    totalPages,
    page,
    pageSize,
  };
};

export const getRankingDramas = (type: 'views' | 'likes' | 'rating' = 'views', limit: number = 10) => {
  const sortedDramas = [...dramas].sort((a, b) => {
    if (type === 'views') return b.views - a.views;
    if (type === 'likes') return b.likes - a.likes;
    return b.rating - a.rating;
  });
  
  return sortedDramas.slice(0, limit);
};

export const toggleFavorite = (dramaId: string, userId: string = currentUserId): boolean => {
  const favorites = loadFavoritesFromStorage();
  const existingIndex = favorites.findIndex(
    f => f.dramaId === dramaId && f.userId === userId
  );
  
  let newFavorites: Favorite[];
  
  if (existingIndex > -1) {
    newFavorites = favorites.filter((_, index) => index !== existingIndex);
    saveFavoritesToStorage(newFavorites);
    return false;
  } else {
    newFavorites = [
      ...favorites,
      {
        id: generateId(),
        dramaId,
        userId,
        createdAt: new Date(),
      }
    ];
    saveFavoritesToStorage(newFavorites);
    return true;
  }
};

export const isFavorite = (dramaId: string, userId: string = currentUserId): boolean => {
  const favorites = loadFavoritesFromStorage();
  return favorites.some(f => f.dramaId === dramaId && f.userId === userId);
};

export const getUserFavorites = (userId: string = currentUserId) => {
  const favorites = loadFavoritesFromStorage();
  const userFavorites = favorites
    .filter(f => f.userId === userId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  
  return userFavorites.map(favorite => {
    const drama = getDramaById(favorite.dramaId);
    return {
      ...favorite,
      drama,
    };
  }).filter(item => item.drama) as Array<Favorite & { drama: Drama }>;
};

export const addPlayHistory = (
  dramaId: string,
  episodeId: string,
  userId: string = currentUserId,
  progress: number = 0
) => {
  const history = loadPlayHistoryFromStorage();
  const existingIndex = history.findIndex(
    h => h.dramaId === dramaId && h.episodeId === episodeId && h.userId === userId
  );
  
  let newHistory: PlayHistory[];
  
  if (existingIndex > -1) {
    newHistory = [...history];
    newHistory[existingIndex] = {
      ...newHistory[existingIndex],
      watchedAt: new Date(),
      progress,
    };
  } else {
    newHistory = [
      ...history,
      {
        id: generateId(),
        dramaId,
        episodeId,
        userId,
        watchedAt: new Date(),
        progress,
      }
    ];
  }
  
  savePlayHistoryToStorage(newHistory);
};

export const getUserPlayHistory = (userId: string = currentUserId) => {
  const history = loadPlayHistoryFromStorage();
  const userHistory = history
    .filter(h => h.userId === userId)
    .sort((a, b) => b.watchedAt.getTime() - a.watchedAt.getTime());
  
  const dramaHistoryMap = new Map<string, PlayHistory & { drama?: Drama; episode?: Episode }>();
  
  for (const historyItem of userHistory) {
    if (!dramaHistoryMap.has(historyItem.dramaId)) {
      const drama = getDramaById(historyItem.dramaId);
      const episode = drama?.episodes.find(e => e.id === historyItem.episodeId);
      dramaHistoryMap.set(historyItem.dramaId, {
        ...historyItem,
        drama,
        episode,
      });
    }
  }
  
  return Array.from(dramaHistoryMap.values())
    .filter(item => item.drama)
    .sort((a, b) => b.watchedAt.getTime() - a.watchedAt.getTime());
};

export const searchDramas = (keyword: string) => {
  const lowerKeyword = keyword.toLowerCase();
  return dramas.filter(drama => 
    drama.title.toLowerCase().includes(lowerKeyword) ||
    drama.description.toLowerCase().includes(lowerKeyword) ||
    drama.cast.some(actor => actor.toLowerCase().includes(lowerKeyword)) ||
    drama.director.toLowerCase().includes(lowerKeyword)
  );
};
