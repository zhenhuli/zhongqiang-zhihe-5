import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { ApiResponse, UserSession } from '@/types';

export async function POST(request: Request): Promise<NextResponse<ApiResponse<UserSession>>> {
  try {
    const body = await request.json();
    const { username, email, password } = body;

    if (!username || !email || !password) {
      return NextResponse.json({
        success: false,
        error: '请填写所有必填字段',
      }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({
        success: false,
        error: '密码至少需要6个字符',
      }, { status: 400 });
    }

    if (db.getUserByUsername(username)) {
      return NextResponse.json({
        success: false,
        error: '用户名已存在',
      }, { status: 400 });
    }

    if (db.getUserByEmail(email)) {
      return NextResponse.json({
        success: false,
        error: '邮箱已被注册',
      }, { status: 400 });
    }

    const hashedPassword = await hashPassword(password);

    const user = db.createUser({
      username,
      email,
      password: hashedPassword,
    });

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
    console.error('Registration error:', error);
    return NextResponse.json({
      success: false,
      error: '注册失败，请稍后重试',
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
