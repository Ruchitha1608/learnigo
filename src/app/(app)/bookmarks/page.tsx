"use client";
import React from "react";
import Image from "next/image";
import { SavedBookmarks } from "@/components/bookmarks";

export default function BookmarksPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="flex flex-col gap-6 items-center justify-center px-6 py-16">
        {/* Hero Text */}
        <div className="flex flex-col gap-2 items-center justify-center text-center">
          <h1 className="text-[48px] font-poppins text-text-primary tracking-[-0.96px] leading-normal">
            Build Your Personal Learning Library.
          </h1>
          <div className="flex gap-[10px] items-center justify-center px-[2px] py-[4px]">
            <p className="text-[22px] font-poppins text-text-secondary tracking-[-0.88px]">
              Collect and revisit your favorite courses anytime.
            </p>
          </div>
        </div>
        
        {/* Hero Banner */}
        {/* <div className="h-[264px] w-full max-w-[1420px] rounded-[16px] relative overflow-hidden">
          <Image
            src="/bookmarks/bookmarks_banner.svg"
            alt="Bookmarks Banner"
            width={1420}
            height={264}
            className="w-full h-full object-cover rounded-[16px]"
          />
        </div> */}
      </section>
      
      {/* Saved Bookmarks Section */}
      <section className="px-6 pb-16">
        <SavedBookmarks />
      </section>
    </div>    
  );
}