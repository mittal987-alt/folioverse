import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Create account — FolioVerse 3D",
};

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Set up your developer profile and reserve your portfolio slug."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
