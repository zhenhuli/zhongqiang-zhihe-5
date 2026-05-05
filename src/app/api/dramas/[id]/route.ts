import { NextResponse } from 'next/server';
import { getDramaById } from '@/lib/data';
import { ApiResponse, Drama } from '@/types';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
): Promise<NextResponse<ApiResponse<Drama>>> {
  try {
    const { id } = params;
    const drama = getDramaById(id);

    if (!drama) {
      return NextResponse.json({
        success: false,
        error: '影视不存在',
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: drama,
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: '获取影视详情失败',
    }, { status: 500 });
  }
}
