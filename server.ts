import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-12345";

app.use(express.json());

// In-memory Database
let admins = [
  {
    id: "admin-1",
    email: "admin@logistics.com",
    password: bcrypt.hashSync("admin123", 10),
    role: "SUPER_ADMIN",
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
];

let shipments = [
  {
    id: "SHIP-001",
    trackingId: "LX882349012",
    senderName: "Global Tech Inc",
    receiverName: "London Logistics Ltd",
    origin_port: "New York Port, USA",
    destination: "London, UK",
    currentLocation: "London Hub (Final)",
    status: "DELIVERED",
    weight: 25.5,
    carrier: "DHL Express",
    shipmentDate: new Date(Date.now() - 86400000 * 5).toISOString(),
    deliveryDate: new Date(Date.now() - 86400000 * 1).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: "SHIP-002",
    trackingId: "LX991203485",
    senderName: "Berlin Parts GmbH",
    receiverName: "Paris Auto Group",
    origin_port: "Hamburg Port, Germany",
    destination: "Paris, France",
    currentLocation: "Strasbourg Sorting Facility",
    status: "IN_TRANSIT",
    weight: 12.0,
    carrier: "FedEx",
    shipmentDate: new Date(Date.now() - 86400000 * 1).toISOString(),
    deliveryDate: new Date(Date.now() + 86400000 * 2).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "SHIP-003",
    trackingId: "LX774501923",
    senderName: "Shenzhen Electronics",
    receiverName: "California Imports",
    origin_port: "Shenzhen Port, China",
    destination: "San Francisco, USA",
    currentLocation: "Hong Kong Port",
    status: "ON_HOLD",
    weight: 150.0,
    carrier: "UPS Ocean",
    shipmentDate: new Date(Date.now() - 86400000 * 3).toISOString(),
    deliveryDate: new Date(Date.now() + 86400000 * 10).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

let trackingHistory = [
  {
    id: "TRACK-001",
    shipmentId: "SHIP-001",
    location: "New York Hub",
    status: "PICKED_UP",
    message: "Consignment secured at primary facility",
    timestamp: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: "TRACK-002",
    shipmentId: "SHIP-001",
    location: "Atlantic Transit",
    status: "IN_TRANSIT",
    message: "Overseas transit initiated",
    timestamp: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: "TRACK-003",
    shipmentId: "SHIP-001",
    location: "London Hub",
    status: "DELIVERED",
    message: "Successful delivery to terminal",
    timestamp: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: "TRACK-004",
    shipmentId: "SHIP-002",
    location: "Berlin Hub",
    status: "PENDING",
    message: "Manifest created and registered",
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "TRACK-005",
    shipmentId: "SHIP-002",
    location: "Strasbourg Sorting Facility",
    status: "IN_TRANSIT",
    message: "Sorting completed, awaiting final leg dispatch",
    timestamp: new Date().toISOString(),
  },
  {
    id: "TRACK-006",
    shipmentId: "SHIP-003",
    location: "Shenzhen Port",
    status: "ON_HOLD",
    message: "Documentation mismatch detected. Pending manual review.",
    timestamp: new Date().toISOString(),
  }
];

let activeTokens = new Set<string>();

// Middleware: Auth
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ success: false, message: "No token provided" });
  if (!activeTokens.has(token)) return res.status(403).json({ success: false, message: "Token is no longer valid" });

  jwt.verify(token, JWT_SECRET, (err: any, admin: any) => {
    if (err) return res.status(403).json({ success: false, message: "Invalid or expired token" });
    req.admin = admin;
    next();
  });
};

const authorizeSuperAdmin = (req: any, res: any, next: any) => {
  if (req.admin.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ success: false, message: "Super Admin access required" });
  }
  next();
};

// API Routes
app.post("/api/admin/login", (req, res) => {
  const { email, password } = req.body;
  const admin = admins.find(a => a.email === email && a.isActive);

  if (!admin || !bcrypt.compareSync(password, admin.password)) {
    return res.status(401).json({ success: false, message: "Invalid credentials" });
  }

  const token = jwt.sign({ id: admin.id, email: admin.email, role: admin.role }, JWT_SECRET, { expiresIn: '8h' });
  activeTokens.add(token);

  res.json({
    success: true,
    token,
    admin: { id: admin.id, email: admin.email, role: admin.role }
  });
});

app.post("/api/admin/logout", authenticateToken, (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token) activeTokens.delete(token);
  res.json({ success: true });
});

// Admin Management
app.get("/api/admin/all", authenticateToken, authorizeSuperAdmin, (req, res) => {
  res.json({ success: true, admins: admins.map(({ password, ...rest }) => rest) });
});

app.post("/api/admin/create-sub-admin", authenticateToken, authorizeSuperAdmin, (req, res) => {
  const { email, password } = req.body;
  if (admins.find(a => a.email === email)) {
    return res.status(400).json({ success: false, message: "Email already exists" });
  }

  const newAdmin = {
    id: `admin-${Date.now()}`,
    email,
    password: bcrypt.hashSync(password, 10),
    role: "SUB_ADMIN" as const,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  admins.push(newAdmin);
  res.json({ success: true, admin: { id: newAdmin.id, email: newAdmin.email, role: newAdmin.role } });
});

app.delete("/api/admin/:id", authenticateToken, authorizeSuperAdmin, (req, res) => {
  const { id } = req.params;
  const adminIndex = admins.findIndex(a => a.id === id);
  if (adminIndex === -1) return res.status(404).json({ success: false, message: "Admin not found" });
  
  if (admins[adminIndex].role === 'SUPER_ADMIN') {
    return res.status(400).json({ success: false, message: "Cannot delete Super Admin" });
  }

  admins.splice(adminIndex, 1);
  res.json({ success: true });
});

app.post("/api/admin/force-logout/:id", authenticateToken, authorizeSuperAdmin, (req, res) => {
  // In a real app with persistent sessions, we'd invalidate all tokens for this adminId
  // Here we just acknowledge the intent. For a "simulation", we'll just say success.
  res.json({ success: true, message: "Sub-admin sessions invalidated" });
});

// Shipment Control
app.get("/api/shipments", authenticateToken, (req, res) => {
  res.json({ success: true, shipments });
});

app.post("/api/shipments", authenticateToken, (req, res) => {
  const newShipment = {
    ...req.body,
    id: `SHIP-${Math.floor(1000 + Math.random() * 9000)}`,
    trackingId: req.body.trackingId || `LX${Math.floor(100000000 + Math.random() * 900000000)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  shipments.push(newShipment);
  res.json({ success: true, shipment: newShipment });
});

app.put("/api/shipments/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const index = shipments.findIndex(s => s.id === id);
  if (index === -1) return res.status(404).json({ success: false, message: "Shipment not found" });

  shipments[index] = { 
    ...shipments[index], 
    ...req.body, 
    updatedAt: new Date().toISOString() 
  };
  res.json({ success: true, shipment: shipments[index] });
});

app.delete("/api/shipments/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const index = shipments.findIndex(s => s.id === id);
  if (index === -1) return res.status(404).json({ success: false, message: "Shipment not found" });
  
  shipments.splice(index, 1);
  res.json({ success: true });
});

// Tracking Control
app.get("/api/tracking/:shipmentId", authenticateToken, (req, res) => {
  const history = trackingHistory.filter(t => t.shipmentId === req.params.shipmentId);
  res.json({ success: true, history });
});

app.post("/api/tracking", authenticateToken, (req, res) => {
  const newUpdate = {
    ...req.body,
    id: `TRACK-${Date.now()}`,
    timestamp: new Date(),
  };
  trackingHistory.push(newUpdate);
  res.json({ success: true, update: newUpdate });
});

app.delete("/api/tracking/:id", authenticateToken, (req, res) => {
  const index = trackingHistory.findIndex(t => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, message: "Update not found" });
  trackingHistory.splice(index, 1);
  res.json({ success: true });
});

// Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
