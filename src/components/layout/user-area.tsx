import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Session-aware header actions. Replaced by the authenticated menu once identity lands. */
export async function UserArea() {
  return (
    <Button asChild size="sm" variant="secondary">
      <Link href="/sign-in">Sign in</Link>
    </Button>
  );
}
