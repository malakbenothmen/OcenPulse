import Link from "next/link";
import { Badge } from "@/components/ui/display";
import { CAMPAIGN_TYPE_META, type CampaignType } from "../domain/types";
import { CampaignCover } from "./campaign-cover";

type HeroProps = {
  title: string;
  objective: string;
  type: CampaignType;
  coverImage: string;
  groupName: string;
  groupSlug: string;
  isDemo: boolean;
  status: string;
};

export function CampaignHero(c: HeroProps) {
  return (
    <header className="relative -mx-4 -mt-8 overflow-hidden sm:mx-0 sm:mt-0 sm:rounded-card">
      <div className="h-[22rem] sm:h-[26rem]">
        <CampaignCover cover={c.coverImage} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/60 to-transparent" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
        <div className="mb-3 flex flex-wrap gap-2">
          <Badge tone="sand">{CAMPAIGN_TYPE_META[c.type].label}</Badge>
          {c.status === "completed" && <Badge tone="aqua">Completed</Badge>}
          {c.isDemo && <Badge tone="outline" className="bg-navy-950/70">Demo data</Badge>}
        </div>
        <h1 className="font-display text-4xl leading-tight text-sand-100 sm:text-6xl">{c.title}</h1>
        <p className="mt-3 max-w-2xl text-base text-sand-100/85 sm:text-lg">{c.objective}</p>
        <p className="mt-3 text-sm text-mist">
          Organised by{" "}
          <Link href={`/groups/${c.groupSlug}`} className="text-aqua-300 underline-offset-4 hover:underline">
            {c.groupName}
          </Link>
        </p>
      </div>
    </header>
  );
}
