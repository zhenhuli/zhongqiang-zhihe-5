import { NextResponse } from 'next/server';
import { getDramasByCategory, searchDramas } from '@/lib/data';
import { ApiResponse, Drama } from '@/types';

export async function GET(request: Request): Promise<NextResponse<ApiResponse<Drama[]>>> {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || 'all';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const pageSize = parseInt(searchParams.get('pageSize') || '12', 10);
    const keyword = searchParams.get('keyword') || '';

    if (keyword) {
      const dramas = searchDramas(keyword);
      return NextResponse.json({
        success: true,
        data: dramas,
        pagination: {
          page: 1,
          pageSize: dramas.length,
          total: dramas.length,
          totalPages: 1,
        },
      });
    }

    const result = getDramasByCategory(category, page, pageSize);

    return NextResponse.json({
      success: true,
      data: result.dramas,
      pagination: {
        page: result.page,
        pageSize: result.pageSize,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: '获取影视列表失败',
    }, { status: 500 });
  }
}
