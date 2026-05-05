import { NextRequest, NextResponse } from 'next/server';
import { signConfirm } from '@/lib/dataStore';
import { SignConfirmRequest } from '@/types';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id: orderId } = params;
    const body: SignConfirmRequest = await request.json();
    
    const { signerName } = body;
    
    if (!signerName) {
      return NextResponse.json(
        {
          success: false,
          message: '请提供签收人姓名',
        },
        { status: 400 }
      );
    }
    
    const order = signConfirm(orderId, signerName);
    
    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: '签收失败，订单可能不存在或已签收',
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json({
      success: true,
      order,
      message: '签收成功',
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: '签收失败',
      },
      { status: 500 }
    );
  }
}
