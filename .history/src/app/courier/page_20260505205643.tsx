'use client';

import { useState, useEffect } from 'react';
import { Card, Select, Button, List, Tag, message, Space, Modal, Form, Radio, Tabs, Divider, Empty, Spin, Descriptions, Typography } from 'antd';
import { ArrowLeftOutlined, GrabOutlined, TruckOutlined, DeliveredProcedureOutlined, ReloadOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { Order, Courier, OrderStatus } from '@/types';

const { Option } = Select;
const { Title } = Typography;

interface OrderCardProps {
  order: Order;
  onGrab: (orderId: string) => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  loading: boolean;
}

const OrderCard: React.FC<OrderCardProps> = ({ order, onGrab, onUpdateStatus, loading }) => {
  const getStatusTag = (status: OrderStatus) => {
    const statusMap: Record<OrderStatus, { text: string; className: string }> = {
      [OrderStatus.PENDING]: { text: '待抢单', className: 'status-badge status-pending' },
      [OrderStatus.ASSIGNED]: { text: '已接单', className: 'status-badge status-assigned' },
      [OrderStatus.TRANSPORTING]: { text: '运输中', className: 'status-badge status-transporting' },
      [OrderStatus.DELIVERING]: { text: '派送中', className: 'status-badge status-delivering' },
      [OrderStatus.DELIVERED]: { text: '已签收', className: 'status-badge status-delivered' },
    };
    const info = statusMap[status];
    return <span className={info.className}>{info.text}</span>;
  };

  const totalWeight = order.items.reduce((sum, item) => sum + item.weight, 0);
  const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Card className="order-card">
      <div className="order-header">
        <span className="order-number">运单号：{order.orderNumber}</span>
        {getStatusTag(order.status)}
      </div>

      <div className="order-info">
        <div className="info-item">
          <span className="info-label">寄件人：</span>
          {order.senderInfo.name} ({order.senderInfo.phone})
        </div>
        <div className="info-item">
          <span className="info-label">收件人：</span>
          {order.receiverInfo.name} ({order.receiverInfo.phone})
        </div>
        <div className="info-item" style={{ gridColumn: '1 / -1' }}>
          <span className="info-label">寄件地址：</span>
          {order.senderInfo.address}
        </div>
        <div className="info-item" style={{ gridColumn: '1 / -1' }}>
          <span className="info-label">收件地址：</span>
          {order.receiverInfo.address}
        </div>
        <div className="info-item">
          <span className="info-label">物品：</span>
          {order.items.map(item => item.name).join('、')}
        </div>
        <div className="info-item">
          <span className="info-label">数量/重量：</span>
          {totalQuantity}件 / {totalWeight.toFixed(2)}kg
        </div>
        {order.courier && (
          <div className="info-item" style={{ gridColumn: '1 / -1' }}>
            <span className="info-label">快递员：</span>
            {order.courier.name} ({order.courier.phone}) - {order.courier.company}
          </div>
        )}
      </div>

      <div className="order-actions">
        {order.status === OrderStatus.PENDING && (
          <Button
            type="primary"
            icon={<GrabOutlined />}
            onClick={() => onGrab(order.id)}
            loading={loading}
          >
            抢单
          </Button>
        )}
        {order.status === OrderStatus.ASSIGNED && (
          <Button
            icon={<TruckOutlined />}
            onClick={() => onUpdateStatus(order.id, OrderStatus.TRANSPORTING)}
            loading={loading}
          >
            开始运输
          </Button>
        )}
        {order.status === OrderStatus.TRANSPORTING && (
          <Button
            icon={<DeliveredProcedureOutlined />}
            onClick={() => onUpdateStatus(order.id, OrderStatus.DELIVERING)}
            loading={loading}
          >
            开始派送
          </Button>
        )}
        {order.status === OrderStatus.DELIVERING && (
          <Tag color="orange">等待收件人签收</Tag>
        )}
        {order.status === OrderStatus.DELIVERED && (
          <Tag color="default">已完成</Tag>
        )}
      </div>
    </Card>
  );
};

const CourierPage = () => {
  const [selectedCourier, setSelectedCourier] = useState<string>('');
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('pending');
  const router = useRouter();

  const fetchCouriers = async () => {
    try {
      const response = await fetch('/api/couriers');
      const data = await response.json();
      if (data.success) {
        setCouriers(data.couriers);
      }
    } catch (error) {
      message.error('获取快递员列表失败');
    }
  };

  const fetchOrders = async () => {
    if (!selectedCourier) return;

    setLoading(true);
    try {
      const response = await fetch('/api/orders');
      const data = await response.json();
      if (data.success) {
        const orders: Order[] = data.orders;
        setPendingOrders(orders.filter(order => order.status === OrderStatus.PENDING));
        setMyOrders(orders.filter(order => order.courierId === selectedCourier));
      }
    } catch (error) {
      message.error('获取订单列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCouriers();
  }, []);

  useEffect(() => {
    if (selectedCourier) {
      fetchOrders();
      
      const interval = setInterval(fetchOrders, 5000);
      return () => clearInterval(interval);
    }
  }, [selectedCourier]);

  const handleGrabOrder = async (orderId: string) => {
    if (!selectedCourier) {
      message.warning('请先选择快递员身份');
      return;
    }

    setActionLoading(true);
    try {
      const response = await fetch(`/api/orders/${orderId}/grab`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ courierId: selectedCourier }),
      });

      const data = await response.json();

      if (data.success) {
        message.success('抢单成功！');
        fetchOrders();
      } else {
        message.error(data.message || '抢单失败');
      }
    } catch (error) {
      message.error('抢单失败，请稍后重试');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, status: OrderStatus) => {
    setActionLoading(true);
    
    const location = status === OrderStatus.TRANSPORTING 
      ? '运输途中' 
      : status === OrderStatus.DELIVERING 
        ? '派送途中' 
        : '';
    
    const description = status === OrderStatus.TRANSPORTING 
      ? '快递已开始运输' 
      : status === OrderStatus.DELIVERING 
        ? '快递已开始派送' 
        : '';

    try {
      const response = await fetch(`/api/orders/${orderId}/trajectory`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status, location, description }),
      });

      const data = await response.json();

      if (data.success) {
        message.success(status === OrderStatus.TRANSPORTING ? '已开始运输' : '已开始派送');
        fetchOrders();
      } else {
        message.error(data.message || '更新状态失败');
      }
    } catch (error) {
      message.error('更新状态失败，请稍后重试');
    } finally {
      setActionLoading(false);
    }
  };

  const tabItems = [
    {
      key: 'pending',
      label: `待抢单 (${pendingOrders.length})`,
    },
    {
      key: 'my',
      label: `我的订单 (${myOrders.length})`,
    },
  ];

  return (
    <div className="container">
      <div className="page-header" style={{ display: 'flex', alignItems: 'center' }}>
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => router.push('/')}
          style={{ marginRight: 16 }}
        >
          返回首页
        </Button>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '600' }}>快递员抢单</h1>
      </div>

      <Card className="form-container" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ marginRight: 12, fontWeight: 500 }}>选择快递员身份：</span>
            <Select
              placeholder="请选择快递员"
              style={{ width: 300 }}
              value={selectedCourier || undefined}
              onChange={setSelectedCourier}
              allowClear
            >
              {couriers.map(courier => (
                <Option key={courier.id} value={courier.id}>
                  {courier.name} ({courier.company})
                </Option>
              ))}
            </Select>
          </div>
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchOrders}
            loading={loading}
          >
            刷新订单
          </Button>
        </div>
      </Card>

      {!selectedCourier ? (
        <Card className="form-container">
          <Empty
            description="请先选择快递员身份"
            style={{ padding: '40px 0' }}
          />
        </Card>
      ) : (
        <Card className="form-container">
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabItems}
          />
          
          <Spin spinning={loading}>
            {activeTab === 'pending' ? (
              pendingOrders.length === 0 ? (
                <Empty description="暂无待抢单" style={{ padding: '40px 0' }} />
              ) : (
                <div>
                  {pendingOrders.map(order => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onGrab={handleGrabOrder}
                      onUpdateStatus={handleUpdateStatus}
                      loading={actionLoading}
                    />
                  ))}
                </div>
              )
            ) : (
              myOrders.length === 0 ? (
                <Empty description="暂无我的订单" style={{ padding: '40px 0' }} />
              ) : (
                <div>
                  {myOrders.map(order => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onGrab={handleGrabOrder}
                      onUpdateStatus={handleUpdateStatus}
                      loading={actionLoading}
                    />
                  ))}
                </div>
              )
            )}
          </Spin>
        </Card>
      )}
    </div>
  );
};

export default CourierPage;
