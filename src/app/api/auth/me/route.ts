import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { ApiResponse, User } from '@/types';

export async function GET(request: Request): Promise<NextResponse<ApiResponse<Omit<User, 'password'>>>> {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json({
        success: false,
        error: '未登录',
      }, { status: 401 });
    }

    const session = db.getSessionByToken(token);

    if (!session) {
      return NextResponse.json({
        success: false,
        error: '登录已过期，请重新登录',
      }, { status: 401 });
    }

    const user = db.getUserById(session.userId);

    if (!user) {
      return NextResponse.json({
        success: false,
        error: '用户不存在',
      }, { status: 404 });
    }

    const { password, ...userWithoutPassword } = user;

    return NextResponse.json({
      success: true,
      data: userWithoutPassword,
    });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json({
      success: false,
      error: '获取用户信息失败',
    }, { status: 500 });
  }
}
