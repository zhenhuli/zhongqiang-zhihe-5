import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getDramaById, dramas } from '@/lib/data';
import { ApiResponse, Drama, Favorite } from '@/types';

export async function GET(request: Request): Promise<NextResponse<ApiResponse<Array<Favorite & { drama: Drama }>>>> {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json({
        success: false,
        error: '请先登录',
      }, { status: 401 });
    }

    const session = db.getSessionByToken(token);

    if (!session) {
      return NextResponse.json({
        success: false,
        error: '登录已过期，请重新登录',
      }, { status: 401 });
    }

    const userFavorites = db.getFavoritesByUserId(session.userId);

    const favoritesWithDrama = userFavorites
      .map(favorite => {
        const drama = getDramaById(favorite.dramaId);
        return {
          ...favorite,
          drama,
        };
      })
      .filter(item => item.drama) as Array<Favorite & { drama: Drama }>;

    return NextResponse.json({
      success: true,
      data: favoritesWithDrama,
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    return NextResponse.json({
      success: false,
      error: '获取收藏列表失败',
    }, { status: 500 });
  }
}

export async function POST(request: Request): Promise<NextResponse<ApiResponse<{ isFavorite: boolean }>>> {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json({
        success: false,
        error: '请先登录',
      }, { status: 401 });
    }

    const session = db.getSessionByToken(token);

    if (!session) {
      return NextResponse.json({
        success: false,
        error: '登录已过期，请重新登录',
      }, { status: 401 });
    }

    const body = await request.json();
    const { dramaId } = body;

    if (!dramaId) {
      return NextResponse.json({
        success: false,
        error: '缺少 dramaId 参数',
      }, { status: 400 });
    }

    const drama = getDramaById(dramaId);
    if (!drama) {
      return NextResponse.json({
        success: false,
        error: '影视不存在',
      }, { status: 404 });
    }

    const isNowFavorite = db.toggleFavorite(session.userId, dramaId);

    return NextResponse.json({
      success: true,
      data: { isFavorite: isNowFavorite },
    });
  } catch (error) {
    console.error('Toggle favorite error:', error);
    return NextResponse.json({
      success: false,
      error: '操作收藏失败',
    }, { status: 500 });
  }
}
