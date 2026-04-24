import { Admin, AuthResponse, Shipment, TrackingUpdate } from "../types";

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('token')}`
});

export const api = {
  auth: {
    login: async (credentials: any): Promise<AuthResponse> => {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      return res.json();
    },
    logout: async () => {
      await fetch('/api/admin/logout', { method: 'POST', headers: getHeaders() });
      localStorage.removeItem('token');
      localStorage.removeItem('admin');
    }
  },
  admins: {
    getAll: async () => {
      const res = await fetch('/api/admin/all', { headers: getHeaders() });
      return res.json();
    },
    create: async (data: any) => {
      const res = await fetch('/api/admin/create-sub-admin', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
      });
      return res.json();
    },
    delete: async (id: string) => {
      const res = await fetch(`/api/admin/${id}`, { method: 'DELETE', headers: getHeaders() });
      return res.json();
    },
    forceLogout: async (id: string) => {
      const res = await fetch(`/api/admin/force-logout/${id}`, {
        method: 'POST',
        headers: getHeaders()
      });
      return res.json();
    }
  },
  shipments: {
    getAll: async () => {
      const res = await fetch('/api/shipments', { headers: getHeaders() });
      return res.json();
    },
    create: async (data: any) => {
      const res = await fetch('/api/shipments', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
      });
      return res.json();
    },
    update: async (id: string, data: any) => {
      const res = await fetch(`/api/shipments/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
      });
      return res.json();
    },
    delete: async (id: string) => {
      const res = await fetch(`/api/shipments/${id}`, { method: 'DELETE', headers: getHeaders() });
      return res.json();
    }
  },
  tracking: {
    getByShipment: async (shipmentId: string) => {
      const res = await fetch(`/api/tracking/${shipmentId}`, { headers: getHeaders() });
      return res.json();
    },
    add: async (data: any) => {
      const res = await fetch('/api/tracking', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
      });
      return res.json();
    },
    delete: async (id: string) => {
      const res = await fetch(`/api/tracking/${id}`, { method: 'DELETE', headers: getHeaders() });
      return res.json();
    }
  }
};
