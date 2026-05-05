export enum OrderStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  TRANSPORTING = 'transporting',
  DELIVERING = 'delivering',
  DELIVERED = 'delivered',
}

export interface SenderInfo {
  name: string;
  phone: string;
  address: string;
}

export interface ReceiverInfo {
  name: string;
  phone: string;
  address: string;
}

export interface ItemInfo {
  name: string;
  quantity: number;
  weight: number;
  description?: string;
}

export interface LogisticsNode {
  id: string;
  status: OrderStatus;
  location: string;
  description: string;
  timestamp: Date;
}

export interface Courier {
  id: string;
  name: string;
  phone: string;
  company: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  senderInfo: SenderInfo;
  receiverInfo: ReceiverInfo;
  items: ItemInfo[];
  status: OrderStatus;
  courierId?: string;
  courier?: Courier;
  logisticsNodes: LogisticsNode[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOrderRequest {
  senderInfo: SenderInfo;
  receiverInfo: ReceiverInfo;
  items: ItemInfo[];
}

export interface CreateOrderResponse {
  success: boolean;
  order?: Order;
  message?: string;
}

export interface GrabOrderRequest {
  orderId: string;
  courierId: string;
}

export interface GrabOrderResponse {
  success: boolean;
  order?: Order;
  message?: string;
}

export interface UpdateTrajectoryRequest {
  orderId: string;
  status: OrderStatus;
  location: string;
  description: string;
}

export interface UpdateTrajectoryResponse {
  success: boolean;
  order?: Order;
  message?: string;
}

export interface SignConfirmRequest {
  orderId: string;
  signerName: string;
  signTime: Date;
}

export interface SignConfirmResponse {
  success: boolean;
  order?: Order;
  message?: string;
}

export interface GetOrderResponse {
  success: boolean;
  order?: Order;
  message?: string;
}

export interface GetOrdersResponse {
  success: boolean;
  orders?: Order[];
  message?: string;
}

export interface GetCouriersResponse {
  success: boolean;
  couriers?: Courier[];
  message?: string;
}
