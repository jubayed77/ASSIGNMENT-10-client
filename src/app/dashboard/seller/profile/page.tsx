"use client";

/**
 * Seller profile (any seller status — pending sellers can edit their name too).
 * GET/PATCH /users/me via the shared ProfileForm (with business fields).
 */
import { useRequireRole } from "@/lib/guards";
import { ProfileForm } from "@/components/dashboard/profile-form";

export default function SellerProfilePage() {
  useRequireRole(["seller"]);
  return (
    <ProfileForm
      showBusiness
      title="Seller Profile"
      description="Update your name, contact details and business information shown to buyers."
    />
  );
}
