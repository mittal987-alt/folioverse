import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FullPageLoader } from "@/components/common/FullPageLoader";
import { PortfolioExperience } from "@/components/portfolio/PortfolioExperience";
import { portfolioService } from "@/services/portfolio.service";

interface PublicPortfolioPageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({
  params,
}: PublicPortfolioPageProps): Promise<Metadata> {
  const { username } = await params;

  try {
    const data = await portfolioService.getPublicByUsername(username);
    if (!data) {
      return {
        title: "Portfolio Not Found — FolioVerse 3D",
        robots: { index: false, follow: false },
      };
    }

    const title =
      data.portfolio.seoTitle ??
      `${data.name} | ${data.headline ?? "Developer Portfolio"}`;
    const description =
      data.portfolio.seoDescription ??
      data.bio?.slice(0, 160) ??
      `Explore ${data.name}'s projects, skills, and experience on FolioVerse.`;
    const socialImage = data.portfolio.socialImageUrl ?? data.avatar;
    const canonicalUrl =
      data.portfolio.customDomainVerified && data.portfolio.customDomain
        ? `https://${data.portfolio.customDomain}`
        : `/u/${encodeURIComponent(data.username)}`;

    return {
      title,
      description,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        type: "profile",
        title,
        description,
        url: canonicalUrl,
        ...(socialImage ? { images: [{ url: socialImage, alt: data.name }] } : {}),
      },
      twitter: {
        card: socialImage ? "summary_large_image" : "summary",
        title,
        description,
        ...(socialImage ? { images: [socialImage] } : {}),
      },
      robots: { index: true, follow: true },
    };
  } catch {
    return {
      title: "Portfolio — FolioVerse 3D",
      robots: { index: false, follow: false },
    };
  }
}

async function PublicPortfolioContent({ username }: { username: string }) {
  const data = await portfolioService.getPublicByUsername(username);

  if (!data) {
    notFound();
  }

  return <PortfolioExperience data={data} />;
}

export default async function PublicPortfolioPage({
  params,
}: PublicPortfolioPageProps) {
  const { username } = await params;

  return (
    <Suspense fallback={<FullPageLoader label="Loading portfolio..." />}>
      <PublicPortfolioContent username={username} />
    </Suspense>
  );
}
