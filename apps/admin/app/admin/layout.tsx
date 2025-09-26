import AdminSidebar from "@/components/Sidebar";
import { isAdmin } from "@/utils/admin-only";
import React from "react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let err: string = "";
  const admin = await isAdmin().catch((error) => {
    if (error instanceof Error) {
      err = error.message;
    }
  });

  if (!admin) {
    console.log(err);
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-slate-200 p-4 text-center text-black dark:bg-gray-900 dark:text-white">
        <h4 className="text-lg">
          {err || "This account does not have admin access."}
        </h4>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full">
      {/* Sidebar - hidden on screens < 1080px */}
      {/* <div className="hidden xl:block flex-shrink-0 mt-4 border-r border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800"> */}
        <AdminSidebar />
      {/* </div> */}
      
      {/* Main content area - scrollable */}
      <div className="flex-1 overflow-x-auto overflow-y-auto bg-slate-200 dark:bg-gray-900">
        <div className="p-4">
          {children}
        </div>
      </div>
    </div>
  );
}