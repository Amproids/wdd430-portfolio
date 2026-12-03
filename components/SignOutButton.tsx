import { logOut } from "@/lib/actions";

export default function SignOutButton() {
  return (
    <form action={logOut}>
      <button type="submit" className="text-blue-600 hover:underline">
        Sign Out
      </button>
    </form>
  );
}
