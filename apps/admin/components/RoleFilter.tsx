"use client";

import { Select } from "flowbite-react";
import { useRouter, useSearchParams } from "next/navigation";

interface RoleFilterProps {
  currentRole: string;
}

export default function RoleFilter({ currentRole }: RoleFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value;
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    
    if (newRole === "all") {
      current.delete("role");
    } else {
      current.set("role", newRole);
    }

    // Reset to first page when changing filter
    current.delete("offset");
    
    const search = current.toString();
    const query = search ? `?${search}` : "";
    
    router.push(`/admin/users${query}`);
  };

  return (
    <div className="flex flex-col gap-1">
      {/* <label htmlFor="role-filter" className="text-sm font-medium text-gray-900 dark:text-white">
        Filter by Role
      </label> */}
      <Select
        id="role-filter"
        value={currentRole}
        onChange={handleRoleChange}
        className="min-w-[150px]"
      >
        <option value="all">All Users</option>
        <option value="owners">Owners</option>
        <option value="managers">Managers</option>
        <option value="caretakers">Caretakers</option>
      </Select>
    </div>
  );
}