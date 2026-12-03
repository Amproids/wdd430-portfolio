import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Owner sign in for managing portfolio projects.",
};

export default function LoginPage() {
  return (
    <main className="container mx-auto px-4 py-12 flex justify-center">
      <div className="w-full max-w-sm">
        <h2 className="text-3xl font-bold mb-6">Sign In</h2>
        <LoginForm />
      </div>
    </main>
  );
}
