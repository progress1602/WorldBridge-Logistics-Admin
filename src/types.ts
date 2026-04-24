export type AdminRole = 'SUPER_ADMIN' | 'SUB_ADMIN';

export interface Admin {
  id: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ShipmentStatus = 'PENDING' | 'IN_TRANSIT' | 'ON_HOLD' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';

export interface Shipment {
  id: string;
  trackingId: string;
  senderName: string;
  receiverName: string;
  origin_port: string;
  destination: string;
  currentLocation: string;
  status: ShipmentStatus;
  weight: number;
  carrier: string;
  shipmentDate: string;
  deliveryDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingUpdate {
  id: string;
  shipmentId: string;
  location: string;
  status: string;
  message: string;
  timestamp: string;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  admin?: {
    id: string;
    email: string;
    role: AdminRole;
  };
  message?: string;
}
