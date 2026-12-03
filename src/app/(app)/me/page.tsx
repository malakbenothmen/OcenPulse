import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, Skeleton } from "@/components/ui/display";
import { AvatarChip } from "@/features/identity/components/avatar-chip";
import { DeleteAccount } from "@/features/identity/components/delete-account";
import { ProfileForm } from "@/features/identity/components/profile-form";
import { listSpots } from "@/features/spots/server/queries";
import { requireUser } from "@/lib/auth/current-user";
import { getDb } from "@/lib/db/client";

export const metadata = { title: "My Profile" };

export default function MePage({ searchParams }: PageProps<"/me">) {
  return (
    <>
      <PageHeader eyebrow="My Profile" title="Your ocean log" description="Your identity, progress and settings." />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <ProfileSection welcome={searchParams.then((p) => p.welcome === "1")} />
      </Suspense>
    </>
  );
}

async function ProfileSection({ welcome }: { welcome: Promise<boolean> }) {
  const user = await requireUser("/me");
  const spots = await listSpots(await getDb());
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <Card>
        {(await welcome) && (
          <p role="status" className="mb-6 rounded-xl bg-aqua-300/10 px-4 py-3 text-sm text-aqua-200">
            Welcome aboard, {user.displayName}! Pick your avatar chip and gear level to personalise Ocean Pulse.
          </p>
        )}
        <ProfileForm
          defaults={{
            displayName: user.displayName,
            avatar: user.avatar,
            homeSpotId: user.homeSpotId,
            gearLevel: user.gearLevel,
          }}
          spots={spots}
        />
      </Card>
      <aside className="flex flex-col gap-4">
        <Card className="flex items-center gap-4">
          <AvatarChip avatar={user.avatar} size="lg" />
          <div>
            <p className="font-display text-xl">{user.displayName}</p>
            <p className="text-sm text-mist capitalize">{user.gearLevel} gear level</p>
          </div>
        </Card>
        <Card>
          <h2 className="text-sm font-semibold">Privacy</h2>
          <p className="mt-1 mb-3 text-xs text-mist">
            Your email is never shown or exported. Surfrider exports are anonymised.
          </p>
          <DeleteAccount />
        </Card>
      </aside>
    </div>
  );
}
