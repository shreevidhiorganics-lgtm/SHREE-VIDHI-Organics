"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Zap,
  Moon,
  Star,
  Check,
} from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";
import { formatPrice } from "@/lib/utils";
import { Product } from "@/types";

interface AshwagandhaSpotlightProps {
  product?: Product;
}

export function AshwagandhaSpotlight({ product }: AshwagandhaSpotlightProps) {
  const addItem = useCartStore((state) => state.addItem);
  const { addToast, openCartDrawer } = useUIStore();
  const [added, setAdded] = useState(false);

  const price = product?.salePrice ?? 399;
  const mrp = product?.mrp ?? 599;
  const discountPercent = Math.round(((mrp - price) / mrp) * 100);
  const rating = product?.rating ?? 4.95;
  const reviewCount = product?.reviewCount ?? 31;

  const handleAddToCart = () => {
    if (!product) return;
    const res = addItem(product);
    if (res.success) {
      setAdded(true);
      addToast("Added Ashwagandha Capsules to your bag!", "success");
      setTimeout(() => setAdded(false), 1600);
      openCartDrawer();
    } else {
      addToast(res.message, "error");
    }
  };

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-[#FAF8F5] via-[#F4EFE6] to-[#FAF8F5] border-y border-[#EDE7DD] relative overflow-hidden">
      {/* Subtle background ambient elements */}
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#D5E2D5]/35 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#E8DEC7]/40 blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="bg-white rounded-3xl lg:rounded-[2.5rem] border border-[#E5DCB8] shadow-[0_8px_40px_-12px_rgba(28,37,30,0.08)] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            {/* Left: Product Imagery Showcase */}
            <div className="lg:col-span-5 bg-gradient-to-br from-[#FAF6EE] to-[#F1E8D5] p-6 sm:p-10 lg:p-12 flex flex-col items-center justify-center relative min-h-[340px] sm:min-h-[420px] border-b lg:border-b-0 lg:border-r border-[#EDE7DD]">
              {/* Badges */}
              <div className="absolute top-4 left-4 sm:top-6 sm:left-6 flex flex-col gap-1.5 z-10">
                <span className="bg-[#1C3F26] text-[#D8B980] border border-[#C5A872]/40 text-[10px] font-bold tracking-wider px-3 py-1 rounded-full uppercase shadow-sm flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#C5A872]" />
                  <span>Daily Adaptogen</span>
                </span>
                <span className="bg-[#C5A872] text-[#18231C] text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm self-start">
                  Save {discountPercent}%
                </span>
              </div>

              {/* Product Bottle Render */}
              <div className="relative w-56 h-64 sm:w-64 sm:h-80 transition-transform duration-500 hover:scale-105">
                <Image
                  src={
                    product?.images[0]?.url ||
                    "https://res.cloudinary.com/tgwjkdi8/image/upload/v1797150856/shree-vidhi-organics/products/ashwagandha-capsules.webp"
                  }
                  alt="Shree Vidhi Pure Ashwagandha Capsules 60 Count"
                  fill
                  sizes="(max-width: 640px) 224px, 256px"
                  className="object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.12)]"
                />
              </div>

              {/* Quick specs pill */}
              <div className="mt-4 inline-flex items-center gap-3 bg-white/90 backdrop-blur-sm border border-[#EDE7DD] px-4 py-1.5 rounded-full text-xs text-forest-900 shadow-xs">
                <span className="font-semibold text-[#1C3F26]">60 CAPSULES</span>
                <span className="text-[#EDE7DD]">|</span>
                <span className="font-light">Withania somnifera</span>
                <span className="text-[#EDE7DD]">|</span>
                <span className="font-semibold text-[#8C6D32]">Pure Root</span>
              </div>
            </div>

            {/* Right: Product Narrative, Benefits & Direct Buy */}
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 space-y-6">
              {/* Rating & Origin */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0ECE4] pb-4">
                <div className="flex items-center gap-2">
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-forest-950">{rating.toFixed(2)} / 5.0</span>
                  <span className="text-xs text-muted-foreground font-light">
                    ({reviewCount} verified reviews)
                  </span>
                </div>
                <span className="text-xs text-forest-900/70 font-light flex items-center gap-1">
                  🌿 <span>Classical Rasayana Formula</span>
                </span>
              </div>

              {/* Main Headline */}
              <div>
                <span className="text-[11px] font-bold text-[#8C6D32] uppercase tracking-[0.2em] block mb-1.5">
                  Stress Relief, Energy &amp; Vitality
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-forest-950 leading-tight">
                  Shree Vidhi Pure Ashwagandha Capsules
                </h2>
                <p className="text-xs sm:text-sm text-forest-900/75 mt-2.5 font-light leading-relaxed">
                  Time-honoured Ayurvedic adaptogen formulated with pure Withania somnifera root to help the body manage everyday physical and mental stress, support deeper restful sleep, and build natural stamina, strength, and vitality.
                </p>
              </div>

              {/* Key Benefits Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#FAF8F5] border border-[#EDE7DD]">
                  <ShieldCheck className="w-4 h-4 text-[#2A5C38] shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <strong className="text-forest-950 font-medium block">Stress &amp; Calm Support</strong>
                    <span className="text-muted-foreground text-[11px] font-light">
                      Helps balance daily physical &amp; mental stress
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#FAF8F5] border border-[#EDE7DD]">
                  <Zap className="w-4 h-4 text-[#C5A872] shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <strong className="text-forest-950 font-medium block">Stamina &amp; Vitality</strong>
                    <span className="text-muted-foreground text-[11px] font-light">
                      Fights fatigue &amp; boosts natural strength
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#FAF8F5] border border-[#EDE7DD]">
                  <Moon className="w-4 h-4 text-[#8C6D32] shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <strong className="text-forest-950 font-medium block">Restful Sleep Quality</strong>
                    <span className="text-muted-foreground text-[11px] font-light">
                      Promotes calm mind &amp; restorative rest
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#FAF8F5] border border-[#EDE7DD]">
                  <CheckCircle2 className="w-4 h-4 text-[#2A5C38] shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <strong className="text-forest-950 font-medium block">Pure Herbal Capsules</strong>
                    <span className="text-muted-foreground text-[11px] font-light">
                      No synthetic binders or chemical fillers
                    </span>
                  </div>
                </div>
              </div>

              {/* Pricing & Call to Action Bar */}
              <div className="pt-4 border-t border-[#F0ECE4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col">
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-2xl sm:text-3xl font-bold text-forest-950">
                      {formatPrice(price)}
                    </span>
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(mrp)}
                    </span>
                    <span className="text-xs font-semibold text-[#2A5C38] bg-[#EBF1EB] px-2 py-0.5 rounded-full">
                      Save {formatPrice(mrp - price)}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#6C766F] font-light mt-0.5">
                    Inclusive of all taxes • Express shipping across India
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className={`py-3.5 px-6 sm:px-8 rounded-full text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-soothe active:scale-95 cursor-pointer ${
                      added
                        ? "bg-[#2A5C38] text-white"
                        : "bg-[#1C3F26] hover:bg-[#14301D] text-white hover:shadow-card"
                    }`}
                  >
                    {added ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Added to Bag!</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4 text-[#D8C7A3]" />
                        <span>Add to Bag • {formatPrice(price)}</span>
                      </>
                    )}
                  </button>

                  <Link
                    href={`/product/${product?.slug || "shree-vidhi-ashwagandha-capsules-60"}`}
                    className="p-3.5 rounded-full border border-[#EDE7DD] hover:border-[#C5A872] bg-white text-forest-900 hover:text-[#8C6D32] transition-colors"
                    title="View Full Product Details"
                    aria-label="View product details"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Bottom Assurance */}
              <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-muted-foreground font-light">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2A5C38]" />
                  <span>100% Quality Assured</span>
                </span>
                <span>•</span>
                <span>Dispatches within 24h</span>
                <span>•</span>
                <span>Pure vegetarian Ayurvedic formulation</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
