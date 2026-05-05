import { NextRequest, NextResponse } from 'next/server';
import { markMessageAsRead } from '@/lib/store';
import { ApiResponse } from '@/lib/types';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    if (!id) {
      return NextResponse.json<ApiResponse<null>>({
        success: false,
        error: '缺少消息ID'
      }, { status: 400 });
    }

    const success = markMessageAsRead(id);
    
    if (!success) {
      return NextResponse.json<ApiResponse<null>>({
        success: false,
        error: '消息不存在'
      }, { status: 404 });
    }

    return NextResponse.json<ApiResponse<null>>({
      success: true
    });
  } catch (error) {
    return NextResponse.json<ApiResponse<null>>({
      success: false,
      error: '标记消息已读失败'
    }, { status: 500 });
  }
}
