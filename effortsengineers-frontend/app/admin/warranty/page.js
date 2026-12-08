"use client";

import AdminLayout from "@/components/AdminLayout";
import AdminCaseQueue from "@/components/admin/AdminCaseQueue";

export default function AdminWarrantyPage() {
  return (
    <AdminLayout>
      <AdminCaseQueue type="warranty" />
    </AdminLayout>
  );
}
