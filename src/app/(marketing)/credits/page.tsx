import Link from "next/link";
import { MEDIA } from "@/config/media";

export const metadata = { title: "Credits" };

/** Attribution for every photograph (required by CC BY / CC BY-SA) and third-party data. */
export default function CreditsPage() {
  return (
    <div className="env-sand grain min-h-screen">
      <div className="mx-auto max-w-5xl px-4 pt-32 pb-20 sm:px-6">
        <p className="font-mono text-xs tracking-[0.3em] text-ocean-600 uppercase">Credits</p>
        <h1 className="mt-3 font-condensed text-6xl font-extrabold tracking-tight uppercase sm:text-8xl">Thank you</h1>
        <p className="mt-4 max-w-2xl text-navy-800/80">
          Ocean Pulse uses freely licensed photographs from Wikimedia Commons. Each image below keeps its author and licence. Product photos come
          from the Decathlon product data; map data © OpenStreetMap contributors.
        </p>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2">
          {MEDIA.map((m) => (
            <li key={m.slot} className="flex gap-4 border-t border-navy-900/15 pt-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- small credit thumbnail */}
              <img src={m.file} alt="" loading="lazy" className="size-24 shrink-0 object-cover" />
              <div className="min-w-0 text-sm">
                <p className="font-medium text-navy-900">{m.title.replace(/\.(jpe?g)$/i, "")}</p>
                <p className="text-navy-800/75">
                  {m.author} ·{" "}
                  {m.licenseUrl ? (
                    <a className="underline" href={m.licenseUrl} target="_blank" rel="noopener noreferrer">
                      {m.license}
                    </a>
                  ) : (
                    m.license
                  )}
                </p>
                <a className="text-ocean-600 underline" href={m.source} target="_blank" rel="noopener noreferrer">
                  Source on Wikimedia Commons
                </a>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-12 text-sm">
          <Link href="/" className="text-ocean-600 underline">
            Back to the ocean
          </Link>
        </p>
      </div>
    </div>
  );
}
