import { NextRequest, NextResponse } from 'next/server';
import { getOrderById, getOrderByNumber } from '@/lib/dataStore';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    let order = getOrderById(id);
    
    if (!order) {
      order = getOrderByNumber(id);
    }
    
    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: '订单不存在',
        },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      order,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: '获取订单信息失败',
      },
      { status: 500 }
    );
  }
}
