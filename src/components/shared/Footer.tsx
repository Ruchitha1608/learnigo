"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

const productLinks = [
  { label: "Create", href: "/" },
  // { label: "About", href: "/about" },
  { label: "Explore Courses", href: "/#browse-popular-courses" },
];

const resourceLinks = [
  { label: "Docs", href: "https://generalized.gitbook.io/generalized-docs", external: true },
  { label: "Privacy Policy", href: "/privacy-policy", external: false },
  { label: "Terms & Conditions", href: "/terms-and-conditions", external: false },
  { label: "Contact", href: "mailto:hello@generalized.xyz", external: true },
];

const GeneralizedLogo = () => (
  <svg width="12" height="13" viewBox="0 0 12 13" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" clipRule="evenodd" d="M2.39076 1.85701C-0.626462 1.99429 -0.162756 4.66296 0.501979 6.07063C0.481063 4.87843 0.966309 2.59443 3.07462 2.99601C3.95308 2.99601 6.33748 3.61094 8.84738 6.07063H10.1023C10.4579 5.96603 11.1565 5.36779 11.1063 3.81169C11.0674 2.60723 9.87324 2.27741 8.87964 2.25774C8.25829 1.13283 7.38621 0.211251 6.21199 0.04686C4.07777 -0.25193 2.88119 0.940418 2.39076 1.85701ZM2.80979 1.85392C3.62588 1.34832 4.91165 0.856609 6.21199 1.23907C7.30037 1.55919 8.0043 2.86596 8.41489 4.13424C7.16826 3.05361 5.35561 2.01862 3.07462 1.86656C2.9839 1.86051 2.89564 1.85632 2.80979 1.85392ZM9.12298 2.73425C9.46881 3.46622 9.71937 4.24777 9.88722 4.94348C10.0251 4.61274 10.066 4.22958 9.91408 3.81169C9.73336 3.3147 9.43573 2.96852 9.12298 2.73425Z" fill="white"/>
    <path fillRule="evenodd" clipRule="evenodd" d="M2.38028 10.2842C-0.63695 10.1469 -0.173243 7.47826 0.491491 6.07058C0.470575 7.26278 0.955821 9.54679 3.06413 9.14521C3.9426 9.1452 6.327 8.53028 8.83689 6.07058H10.0918C10.4474 6.17519 11.146 6.77342 11.0958 8.32953C11.0569 9.53398 9.86275 9.86381 8.86915 9.88348C8.24781 11.0084 7.37572 11.93 6.2015 12.0944C4.06729 12.3931 2.8707 11.2008 2.38028 10.2842ZM2.7993 10.2873C3.61539 10.7929 4.90116 11.2846 6.2015 10.9021C7.28988 10.582 7.99381 9.27525 8.4044 8.00697C7.15777 9.0876 5.34512 10.1226 3.06413 10.2747C2.97341 10.2807 2.88515 10.2849 2.7993 10.2873ZM9.1125 9.40697C9.45832 8.675 9.70888 7.89345 9.87673 7.19774C10.0146 7.52847 10.0556 7.91163 9.9036 8.32953C9.72287 8.82651 9.42524 9.1727 9.1125 9.40697Z" fill="white"/>
  </svg>
);

const FooterContent = () => (
  <footer className="w-full bg-black text-white">
    {/* Logo + Brand Name */}
    <div className="px-6 sm:px-10 pt-8 pb-2 flex items-center gap-2.5">
      <GeneralizedLogo />
      <span className="text-sm font-medium text-white tracking-wide">
        Generalized AI
      </span>
    </div>

    {/* Main Footer Content */}
    <div className="border border-[#2A2A2A] mx-4 sm:mx-6 lg:mx-10">
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#2A2A2A]">
        {/* Left Column - Tagline */}
        <div className="p-8 lg:p-10 flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="text-2xl sm:text-3xl lg:text-[32px] leading-[1.2] tracking-[-0.01em] text-white">
              Ready when
              <br />
              curiosity strikes
            </h2>
            <p className="text-[11px] leading-4.5 tracking-[0.5px] text-[#888888] max-w-60">
              Courses made for you, by you. Just type. We&apos;ll build the
              rest.
            </p>
            <Link
              href="https://x.com/Generalized_xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#888888] hover:text-white transition-colors duration-200 mt-2"
              aria-label="Follow us on X"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span className="text-xs tracking-wide">Follow us on X</span>
            </Link>
          </div>
        </div>

        {/* Middle Column - Product Links */}
        <div className="p-8 lg:p-10">
          <h3 className="text-[11px] tracking-[2px] uppercase text-[#888888] mb-6 font-medium">
            Product
          </h3>
          <ul className="space-y-3">
            {productLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm text-[#CCCCCC] hover:text-white transition-colors duration-200"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Column - Resource Links */}
        <div className="p-8 lg:p-10">
          <h3 className="text-[11px] tracking-[2px] uppercase text-[#888888] mb-6 font-medium">
            Resources
          </h3>
          <ul className="space-y-3">
            {resourceLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="text-sm text-[#CCCCCC] hover:text-white transition-colors duration-200"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>

    {/* GIF Section - Centered and fully visible */}
    <div className="w-full" style={{ contain: "layout style paint" }}>
      <div className="relative w-full h-60 sm:h-80 lg:h-105">
        <Image
          src="/dashboard/generalized-1.gif"
          alt="Generalized AI"
          fill
          className="object-contain object-center"
          unoptimized
          loading="lazy"
        />
      </div>
    </div>

    {/* Bottom Bar */}
    <div className="border-t border-[#2A2A2A] px-6 sm:px-10 py-4">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] tracking-[0.5px] text-[#888888]">
        <span>©2026 Generalized AI</span>
        {/* <Link
          href="/privacy-policy"
          className="hover:text-white transition-colors duration-200"
        >
          Privacy Policy
        </Link> */}
        <span>Crafted by Generalized AI</span>
      </div>
    </div>
  </footer>
);

export const Footer = () => <FooterContent />;

export default Footer;
