import { CalendarDays, MapPin, UsersRound } from "lucide-react";
import Link from "next/link";
import { Badge, Progress } from "@/components/ui/display";
import { formatDateTime } from "@/lib/utils";
import { CAMPAIGN_TYPE_META, type CampaignType } from "../domain/types";
import { CampaignCover } from "./campaign-cover";

export type CampaignCardData = {
  id: string;
  title: string;
  type: CampaignType;
  objective: string;
  startsAt: Date;
  maxParticipants: number;
  registered: number;
  coverImage: string;
  groupName: string;
  spotName: string;
  spotCity: string;
  isDemo?: boolean;
  status?: string;
};

/**
 * Accessible card: the title is the link and its ::after stretches over the
 * whole card, so the link has a real name and the card stays fully clickable.
 * `linked={false}` renders it without navigation (e.g. the studio preview).
 */
export function CampaignCard({ campaign, linked = true }: { campaign: CampaignCardData; linked?: boolean }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-white/10 bg-navy-800/60 transition-[border-color,transform] duration-300 focus-within:border-aqua-300 hover:-translate-y-1 hover:border-aqua-300/50">
      <div className="relative h-36">
        <CampaignCover cover={campaign.coverImage} />
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge tone="sand">{CAMPAIGN_TYPE_META[campaign.type].label}</Badge>
          {campaign.isDemo && <Badge tone="outline" className="bg-navy-950/70">Demo data</Badge>}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="text-xs text-aqua-300">{campaign.groupName}</p>
        <h3 className="font-display text-xl leading-snug text-sand-100">
          {linked ? (
            <Link href={`/campaigns/${campaign.id}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
              {campaign.title}
            </Link>
          ) : (
            campaign.title
          )}
        </h3>
        <p className="line-clamp-2 text-sm text-mist">{campaign.objective}</p>
        <div className="mt-auto flex flex-col gap-2 pt-2 text-xs text-mist">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5" aria-hidden /> {formatDateTime(campaign.startsAt)}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="size-3.5" aria-hidden /> {campaign.spotName}, {campaign.spotCity}
          </span>
          <span className="flex items-center gap-1.5">
            <UsersRound className="size-3.5" aria-hidden /> {campaign.registered} / {campaign.maxParticipants} participants
          </span>
          <Progress value={campaign.registered} max={campaign.maxParticipants} label={`${campaign.title} registrations`} />
        </div>
      </div>
    </article>
  );
}
