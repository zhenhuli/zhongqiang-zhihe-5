import { NextRequest, NextResponse } from 'next/server';
import { grabOrder } from '@/lib/dataStore';
import { GrabOrderRequest } from '@/types';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id: orderId } = params;
    const body: GrabOrderRequest = await request.json();
    
    const { courierId } = body;
    
    if (!courierId) {
      return NextResponse.json(
        {
          success: false,
          message: '请提供快递员ID',
        },
        { status: 400 }
      );
    }
    
    const order = grabOrder(orderId, courierId);
    
    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: '抢单失败，订单可能不存在或已被抢',
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json({
      success: true,
      order,
      message: '抢单成功',
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: '抢单失败',
      },
      { status: 500 }
    );
  }
}
