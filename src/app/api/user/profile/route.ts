import { NextRequest, NextResponse } from 'next/server';
import { findUserById, updateUser } from '@/lib/store';
import { ApiResponse, User } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json<ApiResponse<null>>({
        success: false,
        error: '缺少用户ID'
      }, { status: 400 });
    }

    const user = findUserById(userId);
    
    if (!user) {
      return NextResponse.json<ApiResponse<null>>({
        success: false,
        error: '用户不存在'
      }, { status: 404 });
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

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json<ApiResponse<null>>({
        success: false,
        error: '缺少用户ID'
      }, { status: 400 });
    }

    const allowedUpdates: (keyof User)[] = ['nickname', 'gender', 'signature', 'avatar'];
    const filteredUpdates: Partial<User> = {};
    
    for (const key of allowedUpdates) {
      if (key in updates) {
        filteredUpdates[key] = updates[key];
      }
    }

    const updatedUser = updateUser(id, filteredUpdates);

    if (!updatedUser) {
      return NextResponse.json<ApiResponse<null>>({
        success: false,
        error: '用户不存在'
      }, { status: 404 });
    }

    const { password: _, ...userWithoutPassword } = updatedUser;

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
