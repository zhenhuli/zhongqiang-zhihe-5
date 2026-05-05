'use client';

import { useState, useEffect } from 'react';
import { Card, Input, Button, Form, Descriptions, Tag, Spin, Empty, message, Typography, Divider, Result } from 'antd';
import { ArrowLeftOutlined, SearchOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams } from 'next/navigation';
import { Order, OrderStatus } from '@/types';

const { Search } = Input;
const { Title, Text } = Typography;

const SignConfirmPage = () => {
  const [orderNumber, setOrderNumber] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [signing, setSigning] = useState(false);
  const [signed, setSigned] = useState(false);
  const [form] = Form.useForm();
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

  const searchOrder = async (orderNum: string) => {
    if (!orderNum.trim()) {
      message.warning('请输入运单号');
      return;
    }

    setLoading(true);
    setSearched(true);
    setSigned(false);

    try {
      const response = await fetch(`/api/orders/${orderNum.trim()}`);
      const data = await response.json();

      if (data.success) {
        setOrder(data.order);
        if (data.order.status === OrderStatus.DELIVERED) {
          setSigned(true);
        }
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

  const handleSign = async (values: { signerName: string }) => {
    if (!order) {
      message.warning('请先查询订单');
      return;
    }

    setSigning(true);

    try {
      const response = await fetch(`/api/orders/${order.id}/sign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ signerName: values.signerName }),
      });

      const data = await response.json();

      if (data.success) {
        message.success('签收成功！');
        setOrder(data.order);
        setSigned(true);
      } else {
        message.error(data.message || '签收失败');
      }
    } catch (error) {
      message.error('签收失败，请稍后重试');
    } finally {
      setSigning(false);
    }
  };

  useEffect(() => {
    const orderNumFromUrl = searchParams.get('orderNumber');
    if (orderNumFromUrl) {
      setOrderNumber(orderNumFromUrl);
      searchOrder(orderNumFromUrl);
    }
  }, [searchParams]);

  const canSign = order && order.status === OrderStatus.DELIVERING;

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
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '600' }}>签收确认</h1>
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
        </div>
      </Card>

      <Spin spinning={loading}>
        {!searched ? (
          <Card className="form-container">
            <Empty
              description="请输入运单号查询订单信息"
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
                  {new Date(order.createdAt).toLocaleString('zh-CN')}
                </Descriptions.Item>
                <Descriptions.Item label="收件人" span={2}>
                  {order.receiverInfo.name} ({order.receiverInfo.phone})
                </Descriptions.Item>
                <Descriptions.Item label="收件地址" span={2}>
                  {order.receiverInfo.address}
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

            {signed ? (
              <Card className="form-container" style={{ marginTop: 24 }}>
                <Result
                  status="success"
                  title="签收成功"
                  subTitle={`快递已由 ${order.receiverInfo.name} 签收，感谢您的使用！`}
                  extra={[
                    <Button type="primary" key="tracking" onClick={() => router.push(`/tracking?orderNumber=${order.orderNumber}`)}>
                      查看物流轨迹
                    </Button>,
                    <Button key="home" onClick={() => router.push('/')}>
                      返回首页
                    </Button>,
                  ]}
                />
              </Card>
            ) : canSign ? (
              <Card className="form-container" title="签收确认" style={{ marginTop: 24 }}>
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleSign}
                  initialValues={{ signerName: order.receiverInfo.name }}
                >
                  <Form.Item
                    name="signerName"
                    label="签收人姓名"
                    rules={[{ required: true, message: '请输入签收人姓名' }]}
                  >
                    <Input placeholder="请输入签收人姓名" size="large" />
                  </Form.Item>

                  <Divider />

                  <div style={{ textAlign: 'center' }}>
                    <Button
                      type="primary"
                      size="large"
                      htmlType="submit"
                      loading={signing}
                      icon={<CheckCircleOutlined />}
                      style={{ minWidth: 200 }}
                    >
                      确认签收
                    </Button>
                  </div>
                </Form>
              </Card>
            ) : (
              <Card className="form-container" style={{ marginTop: 24, textAlign: 'center' }}>
                <Title level={4} style={{ marginBottom: 16, color: '#faad14' }}>
                  该订单当前无法签收
                </Title>
                <p style={{ marginBottom: 16, color: '#666' }}>
                  {order.status === OrderStatus.PENDING && '订单尚未被快递员接单，请等待快递员抢单'}
                  {order.status === OrderStatus.ASSIGNED && '快递员已接单，正在准备取件，请耐心等待'}
                  {order.status === OrderStatus.TRANSPORTING && '快递正在运输中，请等待派送'}
                  {order.status === OrderStatus.DELIVERED && '该订单已签收，无需重复操作'}
                </p>
                <Button
                  onClick={() => router.push(`/tracking?orderNumber=${order.orderNumber}`)}
                >
                  查看物流轨迹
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

export default SignConfirmPage;
