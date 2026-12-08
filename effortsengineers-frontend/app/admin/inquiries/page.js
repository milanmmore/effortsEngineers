"use client";

import AdminLayout from "@/components/AdminLayout";
import AdminCaseQueue from "@/components/admin/AdminCaseQueue";

export default function AdminInquiriesPage() {
  return (
    <AdminLayout>
      <AdminCaseQueue type="inquiries" />
    </AdminLayout>
  );
}
