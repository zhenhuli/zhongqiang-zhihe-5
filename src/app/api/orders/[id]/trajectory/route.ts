import { NextRequest, NextResponse } from 'next/server';
import { updateTrajectory } from '@/lib/dataStore';
import { UpdateTrajectoryRequest, OrderStatus } from '@/types';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id: orderId } = params;
    const body: UpdateTrajectoryRequest = await request.json();
    
    const { status, location, description } = body;
    
    if (!status || !location || !description) {
      return NextResponse.json(
        {
          success: false,
          message: '请提供状态、位置和描述信息',
        },
        { status: 400 }
      );
    }
    
    if (!Object.values(OrderStatus).includes(status)) {
      return NextResponse.json(
        {
          success: false,
          message: '无效的订单状态',
        },
        { status: 400 }
      );
    }
    
    if (status === OrderStatus.PENDING) {
      return NextResponse.json(
        {
          success: false,
          message: '不能更新为待抢单状态',
        },
        { status: 400 }
      );
    }
    
    const order = updateTrajectory(orderId, status, location, description);
    
    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: '更新轨迹失败，订单可能不存在或已签收',
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json({
      success: true,
      order,
      message: '轨迹更新成功',
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: '更新轨迹失败',
      },
      { status: 500 }
    );
  }
}
