import { NextRequest, NextResponse } from 'next/server';
import { getOrders, createOrder, getOrdersByStatus } from '@/lib/dataStore';
import { CreateOrderRequest, OrderStatus } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    
    let orders;
    if (status && Object.values(OrderStatus).includes(status as OrderStatus)) {
      orders = getOrdersByStatus(status as OrderStatus);
    } else {
      orders = getOrders();
    }
    
    return NextResponse.json({
      success: true,
      orders,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: '获取订单列表失败',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateOrderRequest = await request.json();
    
    const { senderInfo, receiverInfo, items } = body;
    
    if (!senderInfo || !receiverInfo || !items || items.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: '请填写完整的寄件信息、收件信息和物品信息',
        },
        { status: 400 }
      );
    }
    
    if (!senderInfo.name || !senderInfo.phone || !senderInfo.address) {
      return NextResponse.json(
        {
          success: false,
          message: '请填写完整的寄件人信息',
        },
        { status: 400 }
      );
    }
    
    if (!receiverInfo.name || !receiverInfo.phone || !receiverInfo.address) {
      return NextResponse.json(
        {
          success: false,
          message: '请填写完整的收件人信息',
        },
        { status: 400 }
      );
    }
    
    const order = createOrder(senderInfo, receiverInfo, items);
    
    return NextResponse.json({
      success: true,
      order,
      message: '订单创建成功',
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: '创建订单失败',
      },
      { status: 500 }
    );
  }
}
