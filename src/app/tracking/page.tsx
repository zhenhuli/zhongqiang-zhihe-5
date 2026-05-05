'use client';

import { useState, useEffect } from 'react';
import { Card, Input, Button, Timeline, Descriptions, Tag, Spin, Empty, message, Space, Divider, Typography } from 'antd';
import { ArrowLeftOutlined, SearchOutlined, ReloadOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams } from 'next/navigation';
import { Order, OrderStatus, LogisticsNode } from '@/types';

const { Search } = Input;
const { Title, Text } = Typography;

const TrackingPage = () => {
  const [orderNumber, setOrderNumber] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const getStatusTag = (status: OrderStatus) => {
    const statusMap: Record<OrderStatus, { text: string; color: string }> = {
      [OrderStatus.PENDING]: { text: '待抢单', color: 'gold' },
      [OrderStatus.ASSIGNED]: { text: '已接单', color: 'blue' },
      [OrderStatus.TRANSPORTING]: { text: '运输中', color: 'green' },
      [OrderStatus.DELIVERING]: { text: '派送中', color: 'orange' },
      [OrderStatus.DELIVERED]: { text: '已签收', color: 'default' },
    };
    const info = statusMap[status];
    return <Tag color={info.color}>{info.text}</Tag>;
  };

  const getTimelineColor = (status: OrderStatus) => {
    const colorMap: Record<OrderStatus, string> = {
      [OrderStatus.PENDING]: 'gold',
      [OrderStatus.ASSIGNED]: 'blue',
      [OrderStatus.TRANSPORTING]: 'green',
      [OrderStatus.DELIVERING]: 'orange',
      [OrderStatus.DELIVERED]: 'gray',
    };
    return colorMap[status] || 'blue';
  };

  const getTimelineIcon = (status: OrderStatus, isLatest: boolean) => {
    if (isLatest) {
      return <CheckCircleOutlined style={{ fontSize: '16px', color: '#52c41a' }} />;
    }
    return <ClockCircleOutlined style={{ fontSize: '14px' }} />;
  };

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const searchOrder = async (orderNum: string) => {
    if (!orderNum.trim()) {
      message.warning('请输入运单号');
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      const response = await fetch(`/api/orders/${orderNum.trim()}`);
      const data = await response.json();

      if (data.success) {
        setOrder(data.order);
      } else {
        message.error(data.message || '订单不存在');
        setOrder(null);
      }
    } catch (error) {
      message.error('查询失败，请稍后重试');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    searchOrder(orderNumber);
  };

  const handleRefresh = () => {
    if (order) {
      searchOrder(order.orderNumber);
    }
  };

  useEffect(() => {
    const orderNumFromUrl = searchParams.get('orderNumber');
    if (orderNumFromUrl) {
      setOrderNumber(orderNumFromUrl);
      searchOrder(orderNumFromUrl);
    }
  }, [searchParams]);

  const sortedNodes = order 
    ? [...order.logisticsNodes].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    : [];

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
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '600' }}>物流轨迹查询</h1>
      </div>

      <Card className="form-container" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Search
            placeholder="请输入运单号"
            allowClear
            enterButton={<span><SearchOutlined /> 查询</span>}
            size="large"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            onSearch={handleSearch}
            style={{ flex: 1, maxWidth: 500 }}
          />
          {order && (
            <Button
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
              loading={loading}
              size="large"
            >
              刷新
            </Button>
          )}
        </div>
      </Card>

      <Spin spinning={loading}>
        {!searched ? (
          <Card className="form-container">
            <Empty
              description="请输入运单号查询物流轨迹"
              style={{ padding: '40px 0' }}
            />
          </Card>
        ) : order ? (
          <div>
            <Card className="form-container" title="订单信息">
              <Descriptions bordered column={2}>
                <Descriptions.Item label="运单号" span={2}>
                  <Text strong style={{ fontSize: '16px' }}>{order.orderNumber}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="订单状态">
                  {getStatusTag(order.status)}
                </Descriptions.Item>
                <Descriptions.Item label="创建时间">
                  {formatDate(order.createdAt)}
                </Descriptions.Item>
                <Descriptions.Item label="寄件人" span={2}>
                  {order.senderInfo.name} ({order.senderInfo.phone})
                </Descriptions.Item>
                <Descriptions.Item label="寄件地址" span={2}>
                  {order.senderInfo.address}
                </Descriptions.Item>
                <Descriptions.Item label="收件人" span={2}>
                  {order.receiverInfo.name} ({order.receiverInfo.phone})
                </Descriptions.Item>
                <Descriptions.Item label="收件地址" span={2}>
                  {order.receiverInfo.address}
                </Descriptions.Item>
                <Descriptions.Item label="物品信息" span={2}>
                  {order.items.map((item, index) => (
                    <div key={index}>
                      {item.name} × {item.quantity} ({item.weight}kg)
                      {item.description && <span style={{ color: '#999' }}> - {item.description}</span>}
                    </div>
                  ))}
                </Descriptions.Item>
                {order.courier && (
                  <>
                    <Descriptions.Item label="快递员">
                      {order.courier.name}
                    </Descriptions.Item>
                    <Descriptions.Item label="联系电话">
                      {order.courier.phone}
                    </Descriptions.Item>
                    <Descriptions.Item label="快递公司" span={2}>
                      {order.courier.company}
                    </Descriptions.Item>
                  </>
                )}
              </Descriptions>
            </Card>

            <Card className="form-container" title="物流轨迹" style={{ marginTop: 24 }}>
              <Timeline
                mode="left"
                items={sortedNodes.map((node, index) => ({
                  color: getTimelineColor(node.status),
                  dot: getTimelineIcon(node.status, index === 0),
                  children: (
                    <div style={{ paddingBottom: index === sortedNodes.length - 1 ? 0 : 12 }}>
                      <div style={{ marginBottom: 4 }}>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {formatDate(node.timestamp)}
                        </Text>
                      </div>
                      <div style={{ marginBottom: 4 }}>
                        <Text strong style={{ fontSize: '14px' }}>
                          {node.description}
                        </Text>
                      </div>
                      {node.location && (
                        <div>
                          <Text type="secondary" style={{ fontSize: '13px' }}>
                            {node.location}
                          </Text>
                        </div>
                      )}
                    </div>
                  ),
                }))}
              />
            </Card>

            {order.status === OrderStatus.DELIVERING && (
              <Card className="form-container" style={{ marginTop: 24, textAlign: 'center' }}>
                <Title level={4} style={{ marginBottom: 16 }}>快递正在派送中</Title>
                <p style={{ marginBottom: 16, color: '#666' }}>
                  请保持电话畅通，准备签收快递
                </p>
                <Button
                  type="primary"
                  size="large"
                  onClick={() => router.push(`/sign-confirm?orderNumber=${order.orderNumber}`)}
                >
                  确认签收
                </Button>
              </Card>
            )}
          </div>
        ) : (
          <Card className="form-container">
            <Empty
              description="未找到该订单，请检查运单号是否正确"
              style={{ padding: '40px 0' }}
            />
          </Card>
        )}
      </Spin>
    </div>
  );
};

export default TrackingPage;
