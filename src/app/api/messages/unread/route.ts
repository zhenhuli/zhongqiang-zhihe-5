import { NextRequest, NextResponse } from 'next/server';
import { getUnreadCount } from '@/lib/store';
import { ApiResponse } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const count = getUnreadCount();
    
    return NextResponse.json<ApiResponse<{ count: number }>>({
      success: true,
      data: { count }
    });
  } catch (error) {
    return NextResponse.json<ApiResponse<null>>({
      success: false,
      error: '获取未读消息数失败'
    }, { status: 500 });
  }
}
