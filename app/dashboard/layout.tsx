import Link from "next/link";
import SignOutButton from "@/components/SignOutButton";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="container mx-auto px-4 py-12">
      <nav className="flex flex-wrap items-center gap-4 mb-8 border-b border-gray-200 pb-4">
        <Link href="/dashboard/projects" className="text-blue-600 hover:underline">
          My Projects
        </Link>
        <Link href="/dashboard/projects/new" className="text-blue-600 hover:underline">
          Add a Project
        </Link>
        <Link href="/projects" className="text-blue-600 hover:underline">
          View Public Site
        </Link>
        <div className="ml-auto">
          <SignOutButton />
        </div>
      </nav>
      {children}
    </main>
  );
}
