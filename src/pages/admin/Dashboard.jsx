import AdminShortcuts from "./AdminShortcuts";
import OrderAnalytics from "./OrderAnalytics";
import TableManagement from "./TableManagement";
import UserManagement from "./UserManagement";
import MenuManagement from "./MenuManagement";
import OnlinePlatforms from "./OnlinePlatforms";


export default function AdminDashboard() {
  return (
    <div className="w-full space-y-8 pt-1">
      <AdminShortcuts />

      <OrderAnalytics />

      

      {/* 🔥 ONLINE PLATFORMS */}
      <OnlinePlatforms />
      <MenuManagement />
      <TableManagement />
      <UserManagement />
    </div>
  );
}

