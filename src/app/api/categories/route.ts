import { NextResponse } from 'next/server';
import { categories } from '@/lib/data';
import { ApiResponse, Category } from '@/types';

export async function GET(): Promise<NextResponse<ApiResponse<Category[]>>> {
  try {
    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: '获取分类列表失败',
    }, { status: 500 });
  }
}
