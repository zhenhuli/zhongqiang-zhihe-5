'use client';

import { useState } from 'react';
import { Form, Input, InputNumber, Button, Card, message, Space, Divider, List } from 'antd';
import { PlusOutlined, MinusCircleOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { CreateOrderRequest, ItemInfo, SenderInfo, ReceiverInfo } from '@/types';

const { TextArea } = Input;

interface FormValues {
  senderName: string;
  senderPhone: string;
  senderAddress: string;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  items: ItemInfo[];
}

const SendOrderPage = () => {
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const router = useRouter();

  const onFinish = async (values: FormValues) => {
    setLoading(true);
    
    try {
      const senderInfo: SenderInfo = {
        name: values.senderName,
        phone: values.senderPhone,
        address: values.senderAddress,
      };

      const receiverInfo: ReceiverInfo = {
        name: values.receiverName,
        phone: values.receiverPhone,
        address: values.receiverAddress,
      };

      const items: ItemInfo[] = values.items.map(item => ({
        name: item.name,
        quantity: item.quantity,
        weight: item.weight,
        description: item.description,
      }));

      const requestData: CreateOrderRequest = {
        senderInfo,
        receiverInfo,
        items,
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (data.success) {
        message.success('订单创建成功！');
        setOrderNumber(data.order.orderNumber);
      } else {
        message.error(data.message || '订单创建失败');
      }
    } catch (error) {
      message.error('订单创建失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const onReset = () => {
    form.resetFields();
    setOrderNumber(null);
  };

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
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '600' }}>寄件下单</h1>
      </div>

      {orderNumber ? (
        <Card className="form-container" title="订单创建成功">
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div style={{ fontSize: '48px', color: '#52c41a', marginBottom: 16 }}>✓</div>
            <h2 style={{ fontSize: '20px', marginBottom: 16 }}>订单已成功创建</h2>
            <p style={{ fontSize: '16px', color: '#666', marginBottom: 8 }}>您的运单号是：</p>
            <p style={{ fontSize: '24px', fontWeight: '600', color: '#1890ff', marginBottom: 24 }}>
              {orderNumber}
            </p>
            <p style={{ fontSize: '14px', color: '#999', marginBottom: 24 }}>
              请妥善保管此运单号，用于查询物流轨迹和签收确认
            </p>
            <Space>
              <Button type="primary" onClick={() => router.push(`/tracking?orderNumber=${orderNumber}`)}>
                查询物流轨迹
              </Button>
              <Button onClick={onReset}>继续下单</Button>
            </Space>
          </div>
        </Card>
      ) : (
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            items: [{ name: '', quantity: 1, weight: 0.5 }],
          }}
        >
          <Card className="form-container" title="寄件人信息">
            <div className="form-section">
              <Form.Item
                name="senderName"
                label="姓名"
                rules={[{ required: true, message: '请输入寄件人姓名' }]}
              >
                <Input placeholder="请输入寄件人姓名" />
              </Form.Item>

              <Form.Item
                name="senderPhone"
                label="手机号"
                rules={[
                  { required: true, message: '请输入手机号' },
                  { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' },
                ]}
              >
                <Input placeholder="请输入手机号" />
              </Form.Item>

              <Form.Item
                name="senderAddress"
                label="详细地址"
                rules={[{ required: true, message: '请输入详细地址' }]}
              >
                <TextArea rows={3} placeholder="请输入详细地址" />
              </Form.Item>
            </div>
          </Card>

          <Card className="form-container" title="收件人信息" style={{ marginTop: 24 }}>
            <div className="form-section">
              <Form.Item
                name="receiverName"
                label="姓名"
                rules={[{ required: true, message: '请输入收件人姓名' }]}
              >
                <Input placeholder="请输入收件人姓名" />
              </Form.Item>

              <Form.Item
                name="receiverPhone"
                label="手机号"
                rules={[
                  { required: true, message: '请输入手机号' },
                  { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' },
                ]}
              >
                <Input placeholder="请输入手机号" />
              </Form.Item>

              <Form.Item
                name="receiverAddress"
                label="详细地址"
                rules={[{ required: true, message: '请输入详细地址' }]}
              >
                <TextArea rows={3} placeholder="请输入详细地址" />
              </Form.Item>
            </div>
          </Card>

          <Card className="form-container" title="物品信息" style={{ marginTop: 24 }}>
            <Form.List name="items">
              {(fields, { add, remove }) => (
                <>
                  <div style={{ marginBottom: 16 }}>
                    {fields.map(({ key, name, ...restField }, index) => (
                      <div key={key} style={{ marginBottom: 16, padding: 16, backgroundColor: '#fafafa', borderRadius: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                          <span style={{ fontWeight: 500 }}>物品 {index + 1}</span>
                          {fields.length > 1 && (
                            <Button
                              type="text"
                              danger
                              icon={<MinusCircleOutlined />}
                              onClick={() => remove(name)}
                            >
                              删除
                            </Button>
                          )}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                          <Form.Item
                            {...restField}
                            name={[name, 'name']}
                            label="物品名称"
                            rules={[{ required: true, message: '请输入物品名称' }]}
                            style={{ marginBottom: 0 }}
                          >
                            <Input placeholder="请输入物品名称" />
                          </Form.Item>
                          <Form.Item
                            {...restField}
                            name={[name, 'quantity']}
                            label="数量"
                            rules={[{ required: true, message: '请输入数量' }]}
                            style={{ marginBottom: 0 }}
                          >
                            <InputNumber min={1} placeholder="数量" style={{ width: '100%' }} />
                          </Form.Item>
                          <Form.Item
                            {...restField}
                            name={[name, 'weight']}
                            label="重量 (kg)"
                            rules={[{ required: true, message: '请输入重量' }]}
                            style={{ marginBottom: 0 }}
                          >
                            <InputNumber min={0.1} step={0.1} placeholder="重量" style={{ width: '100%' }} />
                          </Form.Item>
                        </div>
                        <Form.Item
                          {...restField}
                          name={[name, 'description']}
                          label="物品描述"
                          style={{ marginTop: 12, marginBottom: 0 }}
                        >
                          <TextArea rows={2} placeholder="请输入物品描述（可选）" />
                        </Form.Item>
                      </div>
                    ))}
                  </div>
                  <Button
                    type="dashed"
                    onClick={() => add()}
                    block
                    icon={<PlusOutlined />}
                  >
                    添加物品
                  </Button>
                </>
              )}
            </Form.List>
          </Card>

          <div style={{ marginTop: 32, textAlign: 'center' }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading} size="large">
                确认下单
              </Button>
              <Button size="large" onClick={onReset}>
                重置
              </Button>
            </Space>
          </div>
        </Form>
      )}
    </div>
  );
};

export default SendOrderPage;
