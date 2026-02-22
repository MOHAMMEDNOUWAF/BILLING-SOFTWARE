# ☕ Cafe POS System

A **production-ready Restaurant / Café Point of Sale (POS) system** built using **React + Firebase**, designed for real-world café operations with real-time order management, advanced checkout workflows, and role-based access control.

This system supports **Waiter, Cashier, and Admin roles**, includes **split payments**, **online platform pricing logic**, **analytics reporting**, and is optimized for **fast-paced POS environments**.

---

## 🚀 Core Features

### 👨‍🍳 Waiter Module
- View tables grouped by floor (Outdoor / Ground / 1st Floor)
- Live table status tracking
- Create new orders for available tables
- Add items to existing active orders (no duplicate orders)
- Prevent ordering when billing is in progress
- Real-time sync with cashier

---

### 💵 Cashier Module
- Real-time table overview with live timers
- Dedicated checkout panel
- Add items to existing orders before billing
- Supports multiple payment modes:
  - Cash
  - Online
  - Split (Cash + Online)
- Accurate split payment calculations
- WhatsApp bill sharing
- Dummy print integration
- Auto-free table after successful checkout
- Keyboard-friendly POS navigation

---

### 🛍 New Order (Walk-in)
- Create orders without assigning a table
- Add items directly from menu grid
- Checkout or save to waitlist
- Consistent billing logic with table orders

---

### 📦 Takeaway / Online Platform Orders
- Designed for external platforms (Zomato, Swiggy, etc.)
- Select online platform before checkout
- Platform-specific percentage-based price adjustment
- Removes discount & manual payment options
- Direct waitlist or checkout option
- Platform configuration managed from Admin panel

---

## 📊 Admin Dashboard

### 📈 Order Analytics
- Filter by date range
- Total sales (Paid only)
- Cash vs Online breakdown
- Accurate split payment tracking
- Expandable item view
- PDF report generation

---

### 🍽 Menu Management
- Add / edit / delete items
- Category grouping
- Toggle availability
- Mark items as ⭐ Popular

---

### 🪑 Table Management
- Configure tables by floor
- Manage availability

---

### 👥 User Management
Role-based system:
- Admin
- Cashier
- Waiter

---

### 🌐 Online Platform Management
- Add platform name
- Set percentage markup
- Activate / deactivate platforms
- Delete platform
- Firestore-secured admin-only access

---

## 🧠 Business Logic

- One active pending order per table
- Orders are merged instead of duplicated
- Table lifecycle:

## 🛠 Tech Stack

- **Frontend:** React + Vite  
- **Database:** Firebase Firestore  
- **Authentication:** Firebase Auth  
- **Styling:** Tailwind CSS  
- **Icons:** Lucide React  
- **PDF Reports:** jsPDF + autoTable  
- **Real-Time Sync:** Firestore `onSnapshot`

---

## 🔐 Security

- Role-based Firestore security rules  
- Admin-only access for configuration panels  
- Controlled order updates (Cashier/Admin only for payments)  
- Authenticated reads for operational modules  

---

## 📂 Project Structure (Simplified)

src/
│
├── pages/
│ ├── admin/
│ ├── cashier/
│ ├── waiter/
│
├── components/
├── auth/
├── lib/
│ ├── firebase.js
│ ├── toast.js
│
├── styles/

## Setup

```bash
npm install
npm run dev
