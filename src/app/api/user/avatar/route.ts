import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const avatarFile = formData.get('avatar') as File | null;

    if (!avatarFile) {
      return NextResponse.json<ApiResponse<null>>({
        success: false,
        error: '请选择要上传的头像'
      }, { status: 400 });
    }

    if (!avatarFile.type.startsWith('image/')) {
      return NextResponse.json<ApiResponse<null>>({
        success: false,
        error: '文件类型不正确，请上传图片文件'
      }, { status: 400 });
    }

    const maxSize = 5 * 1024 * 1024;
    if (avatarFile.size > maxSize) {
      return NextResponse.json<ApiResponse<null>>({
        success: false,
        error: '图片大小不能超过5MB'
      }, { status: 400 });
    }

    const bytes = await avatarFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = `data:${avatarFile.type};base64,${buffer.toString('base64')}`;

    return NextResponse.json<ApiResponse<{ avatarUrl: string }>>({
      success: true,
      data: {
        avatarUrl: base64
      }
    });
  } catch (error) {
    console.error('头像上传错误:', error);
    return NextResponse.json<ApiResponse<null>>({
      success: false,
      error: '头像上传失败'
    }, { status: 500 });
  }
}
