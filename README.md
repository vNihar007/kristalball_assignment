# 🪖 Military Asset Management System  

A full-stack system for tracking, managing, and auditing military assets (weapons, vehicles, ammunition, and consumables) across multiple bases.  
It provides secure, role-based access for commanders, logistics officers, and admins while ensuring transparency, accountability, and operational efficiency.  

---

## 🚀 Features  

- **Dashboard**  
  - View Opening, Closing, Net Movements, Assigned & Expended assets.  
  - Apply filters (base, equipment type, date range).  
  - Pop-up breakdown of Net Movement (Purchases, Transfers In, Transfers Out).  
  - Export reports in **CSV / JSON** for audits.  

- **Equipment Management**  
  - Create and list military assets.  
  - Track consumables vs non-consumables.  

- **Transactions**  
  - **Purchases**: Log incoming inventory from suppliers.  
  - **Transfers**: Move assets between bases (Transfer Out / In).  
  - **Assignments**: Assign assets to personnel, return, or expend.  

- **Role-Based Access Control (RBAC)**  
  - **Admin**: Full system access.  
  - **Base Commander**: Restricted to their assigned base.  
  - **Logistics Officer**: Limited to purchases and transfers.  

- **Security & Logging**  
  - JWT-based authentication.  
  - Middleware enforced RBAC.  
  - API transaction logging for audits.  

---

## 🛠️ Tech Stack  

### **Backend**
- [Node.js](https://nodejs.org/) + [Express](https://expressjs.com/)  
- [Drizzle ORM](https://orm.drizzle.team/) + [PostgreSQL](https://www.postgresql.org/)  
- JWT Auth + Middleware RBAC  
- Structured logging with Pino  

### **Frontend**
- [React](https://react.dev/) + [Vite](https://vitejs.dev/)  
- Custom CSS (fallback from Tailwind)  
- Responsive design for mobile + desktop  

### **Database**
- **PostgreSQL**  
- Schema designed for asset lifecycle tracking (Purchases → Transfers → Assignments/Expenditures).  

---

## 🗂️ Project Structure  

```bash
military-assets/
├── backend/
│   ├── src/
│   │   ├── modules/         # Auth, Equipment, Transactions, Bases, Dashboard
│   │   ├── middleware/      # Auth, Validation, Error handling
│   │   ├── db/              # Drizzle schema + client
│   │   ├── utils/           # Logger, Errors
│   │   ├── app.ts           # Express app
│   │   └── server.ts        # Server bootstrap
│   ├── drizzle.config.ts
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/           # Dashboard, Equipment, Purchases, Transfers, Assignments
│   │   ├── components/      # Shared UI components
│   │   ├── store/           # Auth & global state
│   │   └── api/             # Axios client
│   └── package.json
│
└── README.md
```

---

## 📊 Database Schema (Core Entities)

| Entity | Purpose |
|--------|---------|
| **Users** | Authentication + role binding |
| **Bases** | Military bases (Alpha, Bravo, etc.) |
| **Equipment** | Weapons, vehicles, ammo, etc. |
| **Transactions** | Purchases, transfers, assignments, expenditures |
| **Personnel** | Individuals who can be assigned assets |

---

## 🔐 Role-Based Access Control (RBAC)

| Role | Permissions |
|------|-------------|
| **Admin** | Full access across system (all bases, equipment, transactions, dashboard) |
| **Base Commander** | Access restricted to their assigned base. Can view dashboard + transactions |
| **Logistics Officer** | Limited to purchases and transfers only |

> Enforced at the middleware layer (role checks on each route).

---

## 📜 API Logging

Every transaction (purchase, transfer, assignment, return, expend) is logged into transactions with:

- `actorUserId` - Who performed the transaction
- `baseId` - Which base the transaction occurred at
- `equipmentId` - The asset involved
- `kind` - Transaction type (PURCHASE / TRANSFER_OUT / ASSIGN / etc.)
- `qty` - Quantity involved
- `status` - Current status
- `meta` - Additional metadata

This ensures complete traceability and audit readiness.

---

## ⚙️ Setup

### 1. Backend

```bash
cd backend
npm install
npx drizzle-kit generate
npx drizzle-kit push
npm run dev
```

Create `.env` file:
```env
DATABASE_URL=postgres://user:pass@localhost:5432/military_db
JWT_SECRET=supersecret
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Create `.env` file:
```env
VITE_API_URL=http://localhost:4000/api/v1
```

---

## 🔑 API Endpoints

### Authentication
```http
POST /auth/signup
POST /auth/login
```

### Dashboard
```http
GET /dashboard
GET /dashboard/net-movement
```

### Equipment Management
```http
POST /equipment
GET  /equipment
```

### Transactions
```http
POST /tx/purchases
POST /tx/transfers/out
POST /tx/transfers/in
```

### Assignments
```http
POST /assignments/assign
POST /assignments/return
POST /assignments/expend
```

---

## 🚀 Features

- **Asset Tracking**: Complete lifecycle management of military equipment
- **Multi-Base Support**: Manage assets across multiple military installations
- **Role-Based Access**: Secure access control for different user roles
- **Audit Trail**: Complete transaction logging for accountability
- **Real-time Dashboard**: Live overview of asset status and movements
- **Transfer Management**: Inter-base asset transfers with full tracking

---

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express
- Drizzle ORM + PostgreSQL
- JWT Authentication

**Frontend:**
- React + Vite
- Custom CSS
- Axios for API calls

---

## 📝 Getting Started

1. Clone the repository
2. Set up PostgreSQL database
3. Configure environment variables
4. Install dependencies for both backend and frontend
5. Run database migrations
6. Start both servers
7. Access the application at `http://localhost:3000`

---

## 🔒 Security

- JWT-based authentication
- Role-based middleware protection
- Complete audit logging
- Secure asset transfer protocols
- Multi-level access control

---

## 📈 Key Benefits

- **Accountability**: Every asset movement is tracked and logged
- **Efficiency**: Streamlined workflows for military logistics
- **Security**: Role-based access ensures proper authorization
- **Transparency**: Complete visibility into asset status and location
- **Compliance**: Built-in audit trails for regulatory requirements
