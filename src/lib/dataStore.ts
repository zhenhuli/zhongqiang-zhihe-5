import { Order, Courier, OrderStatus, LogisticsNode, ItemInfo, SenderInfo, ReceiverInfo } from '@/types';

declare global {
  var globalDataStore: {
    orders: Order[];
    couriers: Courier[];
    orderCounter: number;
  } | undefined;
}

const getGlobalDataStore = () => {
  if (!global.globalDataStore) {
    global.globalDataStore = {
      orders: [],
      couriers: [
        {
          id: 'courier-1',
          name: '张三',
          phone: '13800138001',
          company: '顺丰速运',
        },
        {
          id: 'courier-2',
          name: '李四',
          phone: '13800138002',
          company: '中通快递',
        },
        {
          id: 'courier-3',
          name: '王五',
          phone: '13800138003',
          company: '圆通速递',
        },
      ],
      orderCounter: 10000,
    };
  }
  return global.globalDataStore;
};

const getDataStore = () => {
  return getGlobalDataStore();
};

function generateOrderNumber(): string {
  const dataStore = getDataStore();
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const counter = String(dataStore.orderCounter++).padStart(5, '0');
  return `${year}${month}${day}${counter}`;
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

export function getOrders(): Order[] {
  return [...getDataStore().orders];
}

export function getOrderById(id: string): Order | undefined {
  return getDataStore().orders.find(order => order.id === id);
}

export function getOrderByNumber(orderNumber: string): Order | undefined {
  return getDataStore().orders.find(order => order.orderNumber === orderNumber);
}

export function createOrder(
  senderInfo: SenderInfo,
  receiverInfo: ReceiverInfo,
  items: ItemInfo[]
): Order {
  const dataStore = getDataStore();
  const now = new Date();
  const orderNumber = generateOrderNumber();
  
  const initialNode: LogisticsNode = {
    id: generateId(),
    status: OrderStatus.PENDING,
    location: senderInfo.address,
    description: '订单已创建，等待快递员抢单',
    timestamp: now,
  };

  const newOrder: Order = {
    id: generateId(),
    orderNumber,
    senderInfo,
    receiverInfo,
    items,
    status: OrderStatus.PENDING,
    logisticsNodes: [initialNode],
    createdAt: now,
    updatedAt: now,
  };

  dataStore.orders.push(newOrder);
  return newOrder;
}

export function grabOrder(orderId: string, courierId: string): Order | null {
  const order = getOrderById(orderId);
  const courier = getCourierById(courierId);

  if (!order || !courier) {
    return null;
  }

  if (order.status !== OrderStatus.PENDING) {
    return null;
  }

  const now = new Date();
  const node: LogisticsNode = {
    id: generateId(),
    status: OrderStatus.ASSIGNED,
    location: order.senderInfo.address,
    description: `快递员 ${courier.name} 已接单，准备取件`,
    timestamp: now,
  };

  order.status = OrderStatus.ASSIGNED;
  order.courierId = courierId;
  order.courier = courier;
  order.logisticsNodes.push(node);
  order.updatedAt = now;

  return order;
}

export function updateTrajectory(
  orderId: string,
  status: OrderStatus,
  location: string,
  description: string
): Order | null {
  const order = getOrderById(orderId);

  if (!order) {
    return null;
  }

  if (order.status === OrderStatus.DELIVERED) {
    return null;
  }

  const now = new Date();
  const node: LogisticsNode = {
    id: generateId(),
    status,
    location,
    description,
    timestamp: now,
  };

  order.status = status;
  order.logisticsNodes.push(node);
  order.updatedAt = now;

  return order;
}

export function signConfirm(
  orderId: string,
  signerName: string
): Order | null {
  const order = getOrderById(orderId);

  if (!order) {
    return null;
  }

  if (order.status === OrderStatus.DELIVERED) {
    return null;
  }

  const now = new Date();
  const node: LogisticsNode = {
    id: generateId(),
    status: OrderStatus.DELIVERED,
    location: order.receiverInfo.address,
    description: `快递已由 ${signerName} 签收`,
    timestamp: now,
  };

  order.status = OrderStatus.DELIVERED;
  order.logisticsNodes.push(node);
  order.updatedAt = now;

  return order;
}

export function getCouriers(): Courier[] {
  return [...getDataStore().couriers];
}

export function getCourierById(id: string): Courier | undefined {
  return getDataStore().couriers.find(courier => courier.id === id);
}

export function getOrdersByCourierId(courierId: string): Order[] {
  return getDataStore().orders.filter(order => order.courierId === courierId);
}

export function getOrdersByStatus(status: OrderStatus): Order[] {
  return getDataStore().orders.filter(order => order.status === status);
}
