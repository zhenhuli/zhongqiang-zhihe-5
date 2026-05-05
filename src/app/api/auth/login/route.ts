import { NextRequest, NextResponse } from 'next/server';
import { findUserByUsername } from '@/lib/store';
import { ApiResponse } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json<ApiResponse<null>>({
        success: false,
        error: '用户名和密码不能为空'
      });
    }

    const user = findUserByUsername(username);

    if (!user || user.password !== password) {
      return NextResponse.json<ApiResponse<null>>({
        success: false,
        error: '用户名或密码错误'
      });
    }

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json<ApiResponse<typeof userWithoutPassword>>({
      success: true,
      data: userWithoutPassword
    });
  } catch (error) {
    return NextResponse.json<ApiResponse<null>>({
      success: false,
      error: '服务器错误'
    }, { status: 500 });
  }
}
