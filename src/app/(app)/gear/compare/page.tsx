import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/display";
import type { ProductFacts, SectionId } from "@/features/smart-gear/domain/types";
import { ActivityTracker } from "@/features/ocean-quest/components/activity-tracker";
import { getProduct, listProducts } from "@/features/smart-gear/server/catalog";
import { getCurrentUser } from "@/lib/auth/current-user";

export const metadata = { title: "Compare gear" };

const ROWS: Array<{ label: string; get: (p: ProductFacts) => string | null }> = [
  { label: "Category", get: (p) => p.category || null },
  { label: "Complexity", get: (p) => `${p.complexity.level} (${p.complexity.componentSections} components, ${p.complexity.numericSpecs} numeric specs)` },
  { label: "Price (data snapshot)", get: (p) => (p.price ? `${p.price.min.toFixed(2)}–${p.price.max.toFixed(2)} €` : null) },
  { label: "Rating", get: (p) => (p.rating ? `${p.rating.value} / 5 · ${p.rating.count} reviews` : null) },
  { label: "Sizes", get: (p) => p.sizes.join(", ") || null },
  { label: "Practice level", get: (p) => p.practiceLevels.join(", ") || null },
];

const SECTION_ROWS: SectionId[] = ["materials", "weight", "care", "maintenance", "durability", "environment", "warranty"];

function sectionSummary(p: ProductFacts, id: SectionId): string | null {
  const s = p.sections.find((x) => x.id === id);
  if (!s) return null;
  const facts = s.facts.map((f) => `${f.label}: ${f.value}`);
  const texts = s.texts.map((t) => t.value.split(/(?<=[.!?])\s+/)[0]);
  return [...facts, ...texts].slice(0, 3).join(" · ") || null;
}

export default function ComparePage({ searchParams }: PageProps<"/gear/compare">) {
  return (
    <>
      <PageHeader eyebrow="Smart Gear" title="Compare side by side" description="Shared attributes aligned; missing data is shown as missing, never guessed." />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Compare params={searchParams} />
      </Suspense>
    </>
  );
}

async function Compare({ params }: { params: Promise<Record<string, string | string[] | undefined>> }) {
  const p = await params;
  const all = listProducts();
  const a = getProduct(String(p.a ?? "")) ?? all[0];
  const b = getProduct(String(p.b ?? "")) ?? all[1] ?? all[0];
  const products = [a, b].filter(Boolean) as ProductFacts[];
  const user = await getCurrentUser();
  const cell = (v: string | null) => v ?? <span className="text-mist/70">Not specified in the data</span>;

  return (
    <div className="overflow-x-auto rounded-card border border-white/10">
      <ActivityTracker event="gear.compared" signedIn={Boolean(user)} />
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="bg-navy-800/60">
          <tr>
            <th scope="col" className="w-48 p-4 font-normal text-mist">Attribute</th>
            {products.map((prod) => (
              <th key={prod.slug} scope="col" className="p-4 align-top">
                <Link href={`/gear/${prod.slug}`} className="font-display text-lg text-sand-100 hover:text-aqua-300">
                  {prod.name}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.label} className="border-t border-white/8">
              <th scope="row" className="p-4 font-normal text-mist">{row.label}</th>
              {products.map((prod) => (
                <td key={prod.slug} className="p-4 align-top">{cell(row.get(prod))}</td>
              ))}
            </tr>
          ))}
          {SECTION_ROWS.map((id) => (
            <tr key={id} className="border-t border-white/8">
              <th scope="row" className="p-4 font-normal text-mist capitalize">{id.replace("_", " ")}</th>
              {products.map((prod) => (
                <td key={prod.slug} className="p-4 align-top">{cell(sectionSummary(prod, id))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
