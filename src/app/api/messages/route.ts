import { NextRequest, NextResponse } from 'next/server';
import { getMessages } from '@/lib/store';
import { ApiResponse, Message } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const messages = getMessages();
    
    return NextResponse.json<ApiResponse<Message[]>>({
      success: true,
      data: messages
    });
  } catch (error) {
    return NextResponse.json<ApiResponse<null>>({
      success: false,
      error: '获取消息列表失败'
    }, { status: 500 });
  }
}
