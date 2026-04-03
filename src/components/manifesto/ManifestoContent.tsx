"use client";

import React from "react";

const GeneralizedLogo = () => (
  <svg width="12" height="13" viewBox="0 0 12 13" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" clipRule="evenodd" d="M2.39076 1.85701C-0.626462 1.99429 -0.162756 4.66296 0.501979 6.07063C0.481063 4.87843 0.966309 2.59443 3.07462 2.99601C3.95308 2.99601 6.33748 3.61094 8.84738 6.07063H10.1023C10.4579 5.96603 11.1565 5.36779 11.1063 3.81169C11.0674 2.60723 9.87324 2.27741 8.87964 2.25774C8.25829 1.13283 7.38621 0.211251 6.21199 0.04686C4.07777 -0.25193 2.88119 0.940418 2.39076 1.85701ZM2.80979 1.85392C3.62588 1.34832 4.91165 0.856609 6.21199 1.23907C7.30037 1.55919 8.0043 2.86596 8.41489 4.13424C7.16826 3.05361 5.35561 2.01862 3.07462 1.86656C2.9839 1.86051 2.89564 1.85632 2.80979 1.85392ZM9.12298 2.73425C9.46881 3.46622 9.71937 4.24777 9.88722 4.94348C10.0251 4.61274 10.066 4.22958 9.91408 3.81169C9.73336 3.3147 9.43573 2.96852 9.12298 2.73425Z" fill="black"/>
    <path fillRule="evenodd" clipRule="evenodd" d="M2.38028 10.2842C-0.63695 10.1469 -0.173243 7.47826 0.491491 6.07058C0.470575 7.26278 0.955821 9.54679 3.06413 9.14521C3.9426 9.1452 6.327 8.53028 8.83689 6.07058H10.0918C10.4474 6.17519 11.146 6.77342 11.0958 8.32953C11.0569 9.53398 9.86275 9.86381 8.86915 9.88348C8.24781 11.0084 7.37572 11.93 6.2015 12.0944C4.06729 12.3931 2.8707 11.2008 2.38028 10.2842ZM2.7993 10.2873C3.61539 10.7929 4.90116 11.2846 6.2015 10.9021C7.28988 10.582 7.99381 9.27525 8.4044 8.00697C7.15777 9.0876 5.34512 10.1226 3.06413 10.2747C2.97341 10.2807 2.88515 10.2849 2.7993 10.2873ZM9.1125 9.40697C9.45832 8.675 9.70888 7.89345 9.87673 7.19774C10.0146 7.52847 10.0556 7.91163 9.9036 8.32953C9.72287 8.82651 9.42524 9.1727 9.1125 9.40697Z" fill="black"/>
  </svg>
);

// Monospace text component
const MonoText = ({ 
  children, 
  className = "",
  bold = false 
}: { 
  children: React.ReactNode; 
  className?: string;
  bold?: boolean;
}) => (
  <p 
    className={`text-[11px] sm:text-[12px] md:text-[14px] text-[#484848] leading-[1.4] md:leading-[1.3] ${className}`}
    style={{ 
      fontFamily: "var(--font-ibm-plex-mono), 'IBM Plex Mono', monospace",
      fontWeight: bold ? 700 : 500
    }}
  >
    {children}
  </p>
);

export function ManifestoContent() {
  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between w-full gap-2 sm:gap-0 mb-6 md:mb-12">
        <p 
          className="text-[10px] sm:text-[12px] md:text-[15px] text-[#484848] tracking-normal order-1"
          style={{ fontFamily: "var(--font-ibm-plex-mono), 'IBM Plex Mono', monospace", fontWeight: 500 }}
        >
          THE NEW ERA OF LEARNING
        </p>
        <div className="flex items-center gap-1.5 order-2">
          <GeneralizedLogo />
          <span className="font-bricolage text-[10px] md:text-[11px] text-black tracking-tight">
            Generalized AI
          </span>
        </div>
        <p 
          className="text-[10px] sm:text-[12px] md:text-[15px] text-[#484848] order-3"
          style={{ fontFamily: "var(--font-ibm-plex-mono), 'IBM Plex Mono', monospace", fontWeight: 500 }}
        >
          FEBRUARY 2026
        </p>
      </div>

      {/* Manifesto Content */}
      <div className="flex flex-col gap-5 md:gap-7 w-full max-w-[320px] md:max-w-[361px] mx-auto pl-0 md:pl-8">
        {/* Vision Statement */}
        <div className="space-y-2 md:space-y-3">
          <MonoText>
            We&apos;re building products for the billions who deserve<br />
            access to the knowledge they seek — on their own terms.<br />
            Tools that help billions learn what they truly want to learn,<br />
            ten times faster, more effectively,<br />
            and at a fraction of today&apos;s cost.
          </MonoText>
          <MonoText>
            Our vision is simple but urgent:<br />
            a world where knowledge is not locked behind<br />
            friction, privilege, or price —<br />
            but within reach for billions.<br />
            Not just because technology makes it possible,<br />
            but because access to learning is something<br />
            billions should never have to fight for.
          </MonoText>
        </div>

        {/* Intro Section */}
        <div className="space-y-2 md:space-y-3">
          <MonoText>
            There&apos;s a strange irony unfolding right now.
          </MonoText>
          <MonoText>
            Every day, machines get smarter. AI writes code,<br />
            diagnoses diseases, and composes music.<br />
            We celebrate each breakthrough in artificial intelligence.
          </MonoText>
          <MonoText>
            Yet we—the humans who build these machines—<br />
            are becoming less intelligent.<br />
            Our IQs are declining. Our attention spans are collapsing.<br />
            Students are struggling despite more information than ever.
          </MonoText>
        </div>

        {/* The Problem */}
        <div className="space-y-2 md:space-y-3">
          <MonoText>
            The problem isn&apos;t access to information.<br />
            It&apos;s learning itself.
          </MonoText>
          <MonoText>
            Traditional education: too slow, too expensive.<br />
            Online courses: unwatched videos collecting dust.<br />
            YouTube: chaos without structure.<br />
            AI chatbots: answers that don&apos;t stick.
          </MonoText>
          <MonoText>
            We&apos;re stuck in a paradox:<br />
            technology is making machines smarter<br />
            while leaving humans behind.
          </MonoText>
        </div>

        {/* The Question */}
        <div className="space-y-2 md:space-y-3">
          <MonoText>
            What if we turned AI&apos;s power inward?<br />
            What if instead of just making machines intelligent,<br />
            we used them to make us intelligent?
          </MonoText>
          <MonoText>
            That&apos;s Generalized AI.
          </MonoText>
        </div>

        {/* The Platform */}
        <div className="space-y-2 md:space-y-3">
          <MonoText bold>
            The First Generalized AI Learning Platform
          </MonoText>
          <MonoText>
            Real learning needs three things:
          </MonoText>
        </div>

        {/* Generalized */}
        <div className="space-y-1">
          <MonoText>
            → Generalized AI
          </MonoText>
          <MonoText>
            Learn anything. Career skills. Parenting help.<br />
            Pure curiosity. If you can think it, you can learn it.
          </MonoText>
        </div>

        {/* Personalized */}
        <div className="space-y-1">
          <MonoText>
            → Personalized
          </MonoText>
          <MonoText>
            Courses built for your goals, your style<br />
            (audio, visual, interactive), and your level.<br />
            Not pre-made. Generated for you.
          </MonoText>
        </div>

        {/* Structured */}
        <div className="space-y-1">
          <MonoText>
            → Structured
          </MonoText>
          <MonoText>
            Clear progression. Organized chapters.<br />
            Multiple formats that reinforce learning.<br />
            Real education, not random facts.
          </MonoText>
        </div>

        {/* Mission */}
        <div className="space-y-2 md:space-y-3">
          <MonoText bold>
            Our Mission: Making Humanity Smarter
          </MonoText>
          <MonoText>
            One simple idea:<br />
            anyone, anywhere can learn anything they need to know.
          </MonoText>
          <MonoText>
            Tell us what you want to learn.<br />
            We&apos;ll create the course.<br />
            You&apos;ll gain a real understanding.
          </MonoText>
          <MonoText>
            The tools are finally here.<br />
            The machines are ready to make us smarter.
          </MonoText>
        </div>

        {/* Call to Action */}
        <div className="space-y-2 md:space-y-3">
          <MonoText>
            What will you learn next?
          </MonoText>
          <MonoText>
            Welcome to Generalized AI.
          </MonoText>
        </div>
      </div>
    </div>
  );
}
