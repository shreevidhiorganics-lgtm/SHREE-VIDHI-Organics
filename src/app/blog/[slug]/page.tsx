import React from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Clock, User, Calendar, ArrowLeft, ArrowRight, Sparkles, BookOpen } from "lucide-react";
import type { Metadata } from "next";
import { blogs, products } from "@/lib/data/initial-data";
import { ProductCard } from "@/components/products/ProductCard";
import { BreadcrumbJsonLd, JsonLdScript } from "@/components/seo/JsonLd";
import { getSiteUrl } from "@/lib/utils";

interface BlogDetailPageProps {
  params: {
    slug: string;
  };
}

export function generateMetadata({ params }: BlogDetailPageProps): Metadata {
  const blog = blogs.find((b) => b.slug === params.slug);
  if (!blog) return { title: "Article Not Found" };
  return {
    title: blog.title.slice(0, 60),
    description: (blog.excerpt || blog.title).slice(0, 160),
    alternates: { canonical: `/blog/${blog.slug}` },
    openGraph: {
      title: blog.title,
      description: (blog.excerpt || blog.title).slice(0, 160),
      type: "article",
      url: `https://www.shreevidhiorganics.com/blog/${blog.slug}`,
    },
  };
}

export default function BlogDetailPage({ params }: BlogDetailPageProps) {
  const blog = blogs.find((b) => b.slug === params.slug);
  if (!blog) notFound();

  const relatedProducts = products.slice(0, 3);
  const baseUrl = getSiteUrl();
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Ayurvedic Journal", url: "/blog" },
    { name: blog.title, url: `/blog/${blog.slug}` },
  ];

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: blog.title,
    description: blog.excerpt || blog.title,
    image: blog.coverImage.startsWith("http")
      ? blog.coverImage
      : `${baseUrl}${blog.coverImage}`,
    datePublished: blog.createdAt,
    author: {
      "@type": "Person",
      name: blog.author,
      jobTitle: "Varanasi Ayurvedic Practitioner",
      worksFor: {
        "@type": "Organization",
        name: "Shree Vidhi Organics",
        url: baseUrl,
      },
    },
    publisher: {
      "@type": "Organization",
      name: "Shree Vidhi Organics",
      url: baseUrl,
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/pictures/brand/shreevidhi_logo.avif`,
      },
    },
    mainEntityOfPage: `${baseUrl}/blog/${blog.slug}`,
  };

  return (
    <article className="bg-[#FAF8F5] min-h-screen py-12 sm:py-20">
      <BreadcrumbJsonLd items={breadcrumbs} />
      <JsonLdScript data={articleSchema} />
      <div className="container mx-auto px-4 sm:px-6 max-w-4xl space-y-12">
        {/* Breadcrumb & Back Link */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="text-[11px] text-[#6C766F] flex items-center gap-1.5 font-light">
            <Link href="/" className="hover:text-[#18231C] transition-colors">Home</Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-[#18231C] transition-colors">Ayurvedic Journal</Link>
            <span>/</span>
            <span className="text-[#18231C] font-medium truncate max-w-[200px] sm:max-w-xs">{blog.title}</span>
          </nav>

          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs font-normal text-[#6C766F] hover:text-[#18231C] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Ayurvedic Journal</span>
          </Link>
        </div>

        {/* Title & Metadata */}
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#2D5A38] bg-[#EBF1EB] px-3.5 py-1 rounded-full border border-[#D5E3D5]">
              {blog.category}
            </span>
            <span className="text-xs text-[#6C766F] flex items-center gap-1.5 font-light">
              <Clock className="w-3.5 h-3.5 text-[#8C6D32]" />
              {blog.readTime}
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#18231C] tracking-tight leading-[1.2]">
            {blog.title}
          </h1>

          <div className="flex items-center gap-3 text-xs text-[#18231C] pt-2">
            <div className="w-9 h-9 rounded-full bg-[#18231C] text-[#D8B980] flex items-center justify-center font-serif text-xs">
              SV
            </div>
            <div>
              <span className="font-medium block">{blog.author}</span>
              <span className="text-[#6C766F] font-light text-[11px]">Varanasi Ayurvedic Practitioner</span>
            </div>
          </div>
        </div>

        {/* Hero Image Frame */}
        <div className="relative aspect-[16/9] rounded-3xl sm:rounded-[2.5rem] overflow-hidden border border-[#EDE7DD] shadow-[0_12px_40px_-8px_rgba(28,37,30,0.06)]">
          <Image
            src={blog.coverImage}
            alt={blog.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
          />
        </div>

        {/* Article Body */}
        <div className="bg-white/90 p-8 sm:p-14 rounded-3xl sm:rounded-[2.5rem] border border-[#EDE7DD] shadow-[0_4px_24px_-4px_rgba(28,37,30,0.03)] space-y-8 text-sm sm:text-base text-[#3D463F] leading-relaxed font-light">
          <div className="whitespace-pre-line space-y-5 leading-loose">
            {blog.content}
          </div>

          {/* Tags */}
          {blog.tags.length > 0 && (
            <div className="pt-8 border-t border-[#F0ECE4] flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#8C6D32] mr-2">
                Botanical Tags:
              </span>
              {blog.tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-[#FAF8F5] border border-[#EDE7DD] text-[#4A544E] text-xs px-3.5 py-1 rounded-full font-light"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Author Bio */}
          <div className="pt-8 border-t border-[#F0ECE4] flex flex-col sm:flex-row items-start sm:items-center gap-5 bg-[#FAF8F5] p-6 rounded-2xl border border-[#EDE7DD]">
            <div className="w-14 h-14 rounded-full bg-[#18231C] text-[#D8B980] flex items-center justify-center font-serif text-lg shrink-0 border border-[#C5A872]/40">
              SV
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#8C6D32] font-medium block">
                About the Author
              </span>
              <h2 className="font-serif text-lg text-[#18231C] font-medium">
                {blog.author}
              </h2>
              <p className="text-xs text-[#4A544E] leading-relaxed font-light">
                Ayurvedic practitioner &amp; herbal formulation advisor collaborating with Shree Vidhi Organics in Varanasi to preserve classical Vedic skin, hair, and holistic wellness rituals using ethically sourced, single-origin botanicals.
              </p>
              <Link
                href="/our-story"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1C3F26] hover:text-[#8C6D32] transition-colors pt-1"
              >
                <span>Read Our Varanasi Heritage</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Related Formulations */}
        <div className="space-y-6 pt-8">
          <div className="space-y-1">
            <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#8C6D32] block">
              Sacred Formulations
            </span>
            <h3 className="font-serif text-2xl font-normal text-[#18231C]">
              Related Ayurvedic Preparations
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
