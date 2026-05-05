'use client';

import { Card, Row, Col, Button } from 'antd';
import { useRouter } from 'next/navigation';
import { TruckOutlined, SearchOutlined, CheckCircleOutlined, UserOutlined } from '@ant-design/icons';

const HomePage = () => {
  const router = useRouter();

  const features = [
    {
      title: '寄件下单',
      description: '填写收件人信息和物品信息，快速下单寄件',
      icon: <TruckOutlined style={{ fontSize: '32px', color: '#1890ff' }} />,
      path: '/send-order',
      color: '#1890ff',
    },
    {
      title: '快递员抢单',
      description: '查看待抢单列表，快速抢单承接配送任务',
      icon: <UserOutlined style={{ fontSize: '32px', color: '#52c41a' }} />,
      path: '/courier',
      color: '#52c41a',
    },
    {
      title: '轨迹查询',
      description: '输入运单号，实时查询物流轨迹信息',
      icon: <SearchOutlined style={{ fontSize: '32px', color: '#faad14' }} />,
      path: '/tracking',
      color: '#faad14',
    },
    {
      title: '签收确认',
      description: '确认快递签收，完成整个配送流程',
      icon: <CheckCircleOutlined style={{ fontSize: '32px', color: '#722ed1' }} />,
      path: '/sign-confirm',
      color: '#722ed1',
    },
  ];

  return (
    <div className="container">
      <div className="page-header" style={{ textAlign: 'center', padding: '40px 0' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '600', marginBottom: '16px', color: '#333' }}>
          物流快递管理系统
        </h1>
        <p style={{ fontSize: '16px', color: '#666' }}>
          寄件、派件、轨迹追踪、签收一站式服务
        </p>
      </div>

      <Row gutter={[24, 24]}>
        {features.map((feature, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card
              className="card-shadow"
              hoverable
              bodyStyle={{ padding: '32px', textAlign: 'center' }}
            >
              <div style={{ marginBottom: '24px' }}>
                {feature.icon}
              </div>
              <h3 style={{ 
                fontSize: '18px', 
                fontWeight: '600', 
                marginBottom: '12px', 
                color: feature.color 
              }}>
                {feature.title}
              </h3>
              <p style={{ fontSize: '14px', color: '#666', marginBottom: '24px' }}>
                {feature.description}
              </p>
              <Button
                type="primary"
                onClick={() => router.push(feature.path)}
                style={{ width: '100%' }}
              >
                立即使用
              </Button>
            </Card>
          </Col>
        ))}
      </Row>

      <div style={{ 
        marginTop: '48px', 
        padding: '32px', 
        backgroundColor: '#fff', 
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)' 
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '24px', color: '#333' }}>
          订单状态说明
        </h2>
        <Row gutter={[24, 16]}>
          <Col xs={12} sm={8} md={4}>
            <div style={{ textAlign: 'center' }}>
              <div className="status-badge status-pending" style={{ display: 'inline-block', marginBottom: '8px' }}>
                待抢单
              </div>
              <p style={{ fontSize: '13px', color: '#666' }}>订单已创建，等待快递员抢单</p>
            </div>
          </Col>
          <Col xs={12} sm={8} md={4}>
            <div style={{ textAlign: 'center' }}>
              <div className="status-badge status-assigned" style={{ display: 'inline-block', marginBottom: '8px' }}>
                已接单
              </div>
              <p style={{ fontSize: '13px', color: '#666' }}>快递员已接单，准备取件</p>
            </div>
          </Col>
          <Col xs={12} sm={8} md={4}>
            <div style={{ textAlign: 'center' }}>
              <div className="status-badge status-transporting" style={{ display: 'inline-block', marginBottom: '8px' }}>
                运输中
              </div>
              <p style={{ fontSize: '13px', color: '#666' }}>快递正在运输途中</p>
            </div>
          </Col>
          <Col xs={12} sm={8} md={4}>
            <div style={{ textAlign: 'center' }}>
              <div className="status-badge status-delivering" style={{ display: 'inline-block', marginBottom: '8px' }}>
                派送中
              </div>
              <p style={{ fontSize: '13px', color: '#666' }}>快递正在派送中</p>
            </div>
          </Col>
          <Col xs={12} sm={8} md={4}>
            <div style={{ textAlign: 'center' }}>
              <div className="status-badge status-delivered" style={{ display: 'inline-block', marginBottom: '8px' }}>
                已签收
              </div>
              <p style={{ fontSize: '13px', color: '#666' }}>快递已签收，完成配送</p>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default HomePage;
