import { NextRequest, NextResponse } from 'next/server';
import { markAllMessagesAsRead } from '@/lib/store';
import { ApiResponse } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    markAllMessagesAsRead();
    
    return NextResponse.json<ApiResponse<null>>({
      success: true
    });
  } catch (error) {
    return NextResponse.json<ApiResponse<null>>({
      success: false,
      error: '标记所有消息已读失败'
    }, { status: 500 });
  }
}
