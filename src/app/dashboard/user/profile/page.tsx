"use client";

/** Buyer profile — GET/PATCH /users/me via the shared ProfileForm. */
import { useRequireRole } from "@/lib/guards";
import { ProfileForm } from "@/components/dashboard/profile-form";

export default function UserProfilePage() {
  useRequireRole(["user"]);
  return (
    <ProfileForm
      title="Profile Settings"
      description="Update your name and contact details. Your name is shown on reviews and orders."
    />
  );
}
