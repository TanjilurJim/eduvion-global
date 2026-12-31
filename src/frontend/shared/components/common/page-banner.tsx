import Image from "next/image";
import Link from "next/link";
import { Button } from "@/frontend/shared/components/ui/button";

type PageBannerProps = {
  label: string;
  title: React.ReactNode;
  image?: string;
  href: string;
  linkLabel: string;
  children: React.ReactNode;
};

export function PageBanner({
  label,
  title,
  image,
  href,
  linkLabel,
  children,
}: PageBannerProps) {
  return (
    <section className={image ? "pageBanner pageBannerPhoto" : "pageBanner pageBannerNavy"}>
      {image && (
        <div className="pageBannerBg" aria-hidden="true">
          {/* Load the visible page banner immediately without preloading lower-page copies. */}
          <Image
            src={image}
            alt=""
            fill
            loading="eager"
            fetchPriority="high"
            unoptimized={!image.startsWith("/landing/")}
            sizes="100vw"
          />
        </div>
      )}
      <div className="wrap pageBannerBody">
        <p className="label">{label}</p>
        <h1>{title}</h1>
        <p className="pageBannerLead">{children}</p>
        <div className="pageBannerActions">
          <Button asChild variant="wave">
            <a href="#contact">
              Talk to a counsellor
              <span aria-hidden="true">↓</span>
            </a>
          </Button>
          <Button asChild variant="secondary">
            <Link href={href}>
              {linkLabel}
              <span aria-hidden="true">↗</span>
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
