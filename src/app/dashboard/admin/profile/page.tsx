"use client";

/** Admin profile — GET/PATCH /users/me via the shared ProfileForm. */
import { useRequireRole } from "@/lib/guards";
import { ProfileForm } from "@/components/dashboard/profile-form";

export default function AdminProfilePage() {
  useRequireRole(["admin"]);
  return (
    <ProfileForm
      title="Admin Profile"
      description="Update your name and contact details for your administrator account."
    />
  );
}
