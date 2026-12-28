import Link from "next/link";

import {
  ArrowRight,
  Newspaper,
} from "lucide-react";

import NewsCard from "@/components/public/news/NewsCard";
import type { NewsArticle } from "@/types/news";

export default function LatestNews({
  articles = [],
  loading = false,
}: {
  articles?: NewsArticle[];
  loading?: boolean;
}) {
  const visibleArticles = [...articles]
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() -
        new Date(a.publishedAt).getTime()
    )
    .slice(0, 3);

  return (
    <section className="bg-white py-10 sm:py-16 lg:py-24">

      <div className="mx-auto max-w-7xl px-4 sm:px-8">

        {/* Section Header */}

        <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-12 lg:flex-row lg:items-end lg:gap-6">

          <div className="max-w-3xl">

            <div className="inline-flex items-center gap-2 rounded-full bg-brand-ice-blue px-4 py-1.5 text-xs font-semibold text-brand-deep-sky sm:py-2">

              <Newspaper size={16} />

              STAY INFORMED. STAY AHEAD.

            </div>

            <h2 className="mt-5 text-[24px] font-semibold tracking-tight text-brand-dark sm:text-[32px]">

              Latest Healthcare{" "}

              <span className="text-brand-secondary">

                News & Insights

              </span>

            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">

              Stay updated with healthcare industry
              developments, medical innovations,
              professional career guidance and
              emerging recruitment trends.

            </p>

          </div>

          {/* View All News */}

          <Link
            href="/news"
            className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-brand-soft-sky bg-white px-5 py-3 text-sm font-semibold text-brand-primary transition-colors hover:border-brand-accent hover:bg-brand-pale-blue"
          >

            View All News

            <ArrowRight size={17} />

          </Link>

        </div>

        {/* News Cards */}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : visibleArticles.length > 0 ? (

          <div className="no-scrollbar flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:pb-0 lg:grid-cols-3">

            {visibleArticles.map((article) => (
              <div key={article.id} className="min-w-[85%] snap-start sm:min-w-0">
                <NewsCard
                  article={article}
                />
              </div>
            ))}

          </div>

        ) : (

          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-16 text-center">

            <Newspaper
              size={40}
              className="mx-auto text-slate-400"
            />

            <h3 className="mt-4 text-[17px] font-semibold text-brand-dark sm:text-[18px]">

              No Articles Available

            </h3>

            <p className="mt-2 text-sm text-slate-500">

              Check back later for healthcare news
              and insights.

            </p>

          </div>

        )}

        {/* Bottom CTA */}

        <div className="mt-12 text-center">

          <p className="text-sm text-slate-500">

            Expand your knowledge and stay connected
            with the healthcare industry.

          </p>

          <Link
            href="/news"
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
          >

            Explore All News & Insights

            <ArrowRight size={18} />

          </Link>

        </div>

      </div>

    </section>
  );
}