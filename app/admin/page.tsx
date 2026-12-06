// import AdminDashboard from "@/components/admin/AdminDashboard";
import { requireAdmin } from "@/lib/auth/session";

export default async function AdminPage() {
  const admin = await requireAdmin();

  return (
  
   <>
   <h1>Ini Adalah Dashboard</h1>
   </>
  );
}
