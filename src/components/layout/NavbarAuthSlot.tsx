import { getSession } from "@/lib/auth";
import { UserDropdown } from "./UserDropdown";

/**
 * Server Component slot reading current user session for the client dropdown.
 */
export async function NavbarAuthSlot() {
  const user = await getSession();
  return <UserDropdown user={user} />;
}
