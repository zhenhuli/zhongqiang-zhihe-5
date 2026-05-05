import { NextResponse } from 'next/server';
import { getRankingDramas } from '@/lib/data';
import { ApiResponse, Drama } from '@/types';

export async function GET(request: Request): Promise<NextResponse<ApiResponse<Drama[]>>> {
  try {
    const { searchParams } = new URL(request.url);
    const type = (searchParams.get('type') as 'views' | 'likes' | 'rating') || 'views';
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const dramas = getRankingDramas(type, limit);

    return NextResponse.json({
      success: true,
      data: dramas,
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: '获取排行榜失败',
    }, { status: 500 });
  }
}
