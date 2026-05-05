import { NextResponse } from 'next/server';
import { getCouriers } from '@/lib/dataStore';

export async function GET() {
  try {
    const couriers = getCouriers();
    return NextResponse.json({
      success: true,
      couriers,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: '获取快递员列表失败',
      },
      { status: 500 }
    );
  }
}
