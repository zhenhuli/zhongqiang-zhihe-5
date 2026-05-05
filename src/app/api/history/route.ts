import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getDramaById } from '@/lib/data';
import { ApiResponse, Drama, Episode, PlayHistory } from '@/types';

export async function GET(request: Request): Promise<NextResponse<ApiResponse<Array<PlayHistory & { drama?: Drama; episode?: Episode }>>>> {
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

    const userHistory = db.getPlayHistoryByUserId(session.userId);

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

    const historyWithDetails = Array.from(dramaHistoryMap.values())
      .filter(item => item.drama)
      .sort((a, b) => new Date(b.watchedAt).getTime() - new Date(a.watchedAt).getTime());

    return NextResponse.json({
      success: true,
      data: historyWithDetails,
    });
  } catch (error) {
    console.error('Get history error:', error);
    return NextResponse.json({
      success: false,
      error: '获取播放记录失败',
    }, { status: 500 });
  }
}

export async function POST(request: Request): Promise<NextResponse<ApiResponse<void>>> {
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
    const { dramaId, episodeId, progress } = body;

    if (!dramaId || !episodeId) {
      return NextResponse.json({
        success: false,
        error: '缺少必要参数',
      }, { status: 400 });
    }

    const drama = getDramaById(dramaId);
    if (!drama) {
      return NextResponse.json({
        success: false,
        error: '影视不存在',
      }, { status: 404 });
    }

    db.addPlayHistory(session.userId, dramaId, episodeId, progress || 0);

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error('Add history error:', error);
    return NextResponse.json({
      success: false,
      error: '添加播放记录失败',
    }, { status: 500 });
  }
}
