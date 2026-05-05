import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { ApiResponse, UserSession } from '@/types';

export async function POST(request: Request): Promise<NextResponse<ApiResponse<UserSession>>> {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json({
        success: false,
        error: '请输入用户名和密码',
      }, { status: 400 });
    }

    const user = db.getUserByUsername(username) || db.getUserByEmail(username);

    if (!user) {
      return NextResponse.json({
        success: false,
        error: '用户不存在',
      }, { status: 401 });
    }

    const hashedPassword = await hashPassword(password);

    if (user.password !== hashedPassword) {
      return NextResponse.json({
        success: false,
        error: '密码错误',
      }, { status: 401 });
    }

    const session = db.createSession(user.id, user.username);

    return NextResponse.json({
      success: true,
      data: {
        userId: session.userId,
        username: session.username,
        token: session.token,
        createdAt: session.createdAt,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({
      success: false,
      error: '登录失败，请稍后重试',
    }, { status: 500 });
  }
}

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'drama_tracker_salt_2024');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
