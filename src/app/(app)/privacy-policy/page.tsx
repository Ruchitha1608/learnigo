"use client";

import React from "react";
import { Footer } from "@/components/shared";

const sections = [
  {
    id: "introduction",
    title: "1. Introduction",
    content: `Generalized AI is committed to protecting your privacy and handling your personal information responsibly. This Privacy Policy explains how we collect, use, disclose, and safeguard information when you access or use the Generalized AI platform, website, and related services (collectively, the "Platform").

Generalized AI is an AI-powered learning platform that allows users to generate, publish, and consume structured educational courses from simple prompts. The Platform provides AI-generated text lessons, images, podcasts, quizzes, exams, and exportable learning materials. In order to operate, maintain, and improve these services, we process certain user-provided information, usage data, and technical information.

This Privacy Policy applies to all users of the Generalized AI Platform. By accessing or using the Platform, you acknowledge that you have read and understood this Privacy Policy and consent to the collection, use, and disclosure of your information as described herein.`,
  },
  {
    id: "information-we-collect",
    title: "2. Information We May Collect",
    subsections: [
      {
        title: "2.1 Wallet and Authentication Information",
        content: `Generalized AI uses wallet-based authentication. When you connect a digital wallet to the Platform, we collect your wallet address and related public blockchain information associated with that address. This may include publicly available metadata necessary to authenticate your access and maintain platform security.

We may also collect technical authentication data such as signature verifications, network identifiers, and connection details required to facilitate wallet-based login. Generalized AI does not currently support email, username/password, or social login, and no such information is collected during authentication.

For security, fraud prevention, or compliance purposes, wallet addresses may be screened using third-party risk or compliance tools.`,
      },
      {
        title: "2.2 Course Generation Inputs and Platform Activity",
        content: `When you use Generalized AI to generate courses or learning materials, we collect the information necessary to provide those services. This includes:`,
        list: [
          "Topics, prompts, and instructions you submit",
          "Configuration or generation settings",
          "Course structure data",
          "Generated outputs such as text lessons, images, quizzes, exams, and podcasts associated with your account",
        ],
        after: `This information is processed to generate courses, publish content to the Platform, maintain system performance, prevent misuse, and improve the quality, accuracy, and reliability of AI-generated learning content.

Please note that all courses generated on Generalized AI are public by default, and generated course content may be visible to other users.`,
      },
      {
        title: "2.3 Device and Usage Information",
        content: `When you access or interact with the Platform, we automatically collect certain technical and usage information, which may include:`,
        list: [
          "IP address",
          "Browser type and version",
          "Operating system and device information",
          "Session duration",
          "Pages viewed and features accessed",
          "Course consumption, quiz participation, and exam activity",
          "General interaction patterns with the Platform",
        ],
        after:
          "We may also collect diagnostic data such as system logs, performance metrics, and error reports. Cookies or similar technologies may be used to support essential functionality, platform security, analytics, and user experience optimization.",
      },
      {
        title: "2.4 Communications and Support Information",
        content: `If you contact Generalized AI for support or communicate with us through available channels, we may collect the information you choose to provide. This may include message content, attachments, screenshots, and related metadata.

While wallet-based authentication does not require personal contact details, if you voluntarily provide personal information (such as an email address) for support or communication purposes, we will process that information in accordance with this Privacy Policy.`,
      },
      {
        title: "2.5 Third-Party Services, Integrations, and Infrastructure Data",
        content:
          "Generalized AI may rely on third-party service providers and infrastructure partners to operate the Platform. When you interact with these services—directly or indirectly—we may collect or receive technical information related to those interactions. This may include:",
        list: [
          "API request data and usage logs",
          "Timestamps and performance metrics",
          "Integration behavior and error diagnostics",
          "Technical data received from wallet providers or hosting infrastructure",
        ],
        after:
          "This information is used to ensure platform reliability, security, abuse prevention, and ongoing improvement.",
      },
      {
        title: "2.6 Analytics, Personalization, and Engagement Data",
        content:
          "To improve Generalized AI and enhance the learning experience, we may collect and analyze information about how users interact with the Platform. This includes:",
        list: [
          "Feature usage patterns",
          "Course generation and consumption behavior",
          "Quiz and exam engagement",
          "System performance and interaction flows",
        ],
        after:
          "Information related to interactions with AI-generated learning tools may be processed for analytics, personalization, and product improvement purposes. Where possible, data is analyzed in aggregated or anonymized form.",
      },
    ],
  },
  {
    id: "how-we-use",
    title: "3. How We Use Your Information",
    subsections: [
      {
        title: "3.1 Platform Operation and Service Provision",
        content: `We use the information we collect to operate, maintain, and improve the Generalized AI Platform and its features. This includes enabling wallet-based authentication, generating AI-powered courses, publishing learning content, delivering quizzes and exams, supporting course discovery, and enabling export functionality.

Information is processed to ensure that:`,
        list: [
          "Course generation functions correctly",
          "Learning content is delivered reliably",
          "Quizzes and exams operate as intended",
          "Public course pages load and display properly",
          "Export features function accurately",
        ],
        after:
          "We also use this information to provide technical assistance and customer support, troubleshoot issues, and optimize overall platform performance and reliability.",
      },
      {
        title: "3.2 Security, Compliance, and Risk Management",
        content: `We may use your information to detect, prevent, and address security threats, misuse of the Platform, unauthorized access, or other harmful or unlawful activities.

Wallet addresses and platform interactions may be monitored or screened using third-party tools for security, fraud prevention, or compliance purposes. We may log platform activity to support abuse detection, system integrity, and operational safety.

Information may also be used to comply with applicable laws, regulations, and legal obligations related to operating a digital education and AI-powered software platform.`,
      },
      {
        title: "3.3 Analytics, Research, and Platform Improvement",
        content:
          "We analyze usage patterns, interaction behavior, and system performance to understand how users interact with Generalized AI and to improve the Platform. This may include analyzing:",
        list: [
          "Course generation behavior",
          "Course consumption and navigation",
          "Quiz and exam engagement",
          "Feature usage and system performance",
        ],
        after:
          "We may conduct internal research to improve AI-generated learning quality, refine course structure, enhance assessments, develop new features, and improve reliability and scalability of the Platform.",
      },
      {
        title: "3.4 Communications and Platform Updates",
        content: `If you contact us for support or communicate with us through available channels, we use the information you provide to respond to inquiries, resolve issues, and provide assistance.

If you voluntarily provide contact information (such as an email address) during support interactions, we may use it to send:`,
        list: [
          "Service-related communications",
          "Important platform updates",
          "Feature announcements or notices related to your use of Generalized AI",
        ],
        after:
          "Because authentication is wallet-based, we do not collect personal contact information unless you choose to provide it voluntarily.",
      },
      {
        title: "3.5 Legal and Regulatory Purposes",
        content:
          "We may use your information to comply with applicable legal obligations, respond to lawful requests, cooperate with regulatory or law enforcement authorities, and protect the rights, property, and safety of Generalized AI, its users, and the public.\n\nInformation may also be used to establish, exercise, or defend legal claims, and to enforce our Terms & Conditions, platform policies, and safeguards.",
      },
    ],
  },
  {
    id: "how-we-share",
    title: "4. How We May Share Your Information",
    subsections: [
      {
        title: "4.1 Service Providers and Infrastructure Partners",
        content:
          "We may share information with third-party service providers that support the operation and improvement of Generalized AI. These providers may assist with:",
        list: [
          "Hosting and infrastructure",
          "Security and fraud prevention",
          "Analytics and performance monitoring",
          "AI processing and content generation",
          "Customer support tooling",
        ],
        after:
          "All service providers are required to use appropriate safeguards and to process information only for the purposes we specify. They are not permitted to use your information for their own independent purposes.",
      },
      {
        title: "4.2 Public Nature of Course Content",
        content:
          "Courses generated on Generalized AI are public by default. This means that text lessons, images, quizzes, and other course materials you generate may be accessible to other users and visitors to the Platform.\n\nPlease do not include personal, confidential, or sensitive information in course prompts or content submissions. While platform usage data and account-level information are not publicly displayed, published course content is intended for public learning and discovery.",
      },
      {
        title: "4.3 Aggregated and Anonymized Information",
        content:
          "We may use and share aggregated or anonymized information for analytics, research, and platform improvement. This may include high-level insights such as:",
        list: [
          "Popular course topics",
          "Feature usage trends",
          "General engagement metrics",
          "System performance statistics",
        ],
        after:
          "Such information does not identify individual users and is used solely to improve the functionality, reliability, and quality of the Platform.",
      },
      {
        title: "4.4 Legal and Regulatory Disclosures",
        content:
          "We may disclose information if we believe in good faith that disclosure is necessary to:",
        list: [
          "Comply with applicable laws or regulations",
          "Respond to lawful requests or legal processes",
          "Protect the rights, property, or safety of Generalized AI, its users, or others",
        ],
        after:
          "This may include enforcing our Terms & Conditions, investigating potential violations, responding to claims, or cooperating with law enforcement or regulatory authorities when required.",
      },
      {
        title: "4.5 Business Transfers and Corporate Transactions",
        content:
          "If Generalized AI is involved in a merger, acquisition, reorganization, sale of assets, bankruptcy, or similar transaction, your information may be transferred as part of that transaction.\n\nIf such a transfer results in your information becoming subject to a materially different privacy policy, we will provide notice and, where required by law, an opportunity to discontinue use of the Platform before the transfer takes effect.",
      },
      {
        title: "4.6 Consent and Legitimate Interests",
        content:
          "We may share your information with third parties when you explicitly consent to such sharing. We may also share information when we have a legitimate business interest in doing so—such as improving platform capabilities, conducting research, or developing integrations—provided such sharing complies with applicable privacy laws and does not compromise user privacy.",
      },
    ],
  },
  {
    id: "data-retention",
    title: "5. Data Retention",
    subsections: [
      {
        title: "5.1 Retention Periods",
        content:
          "We retain information for as long as reasonably necessary to fulfill the purposes described in this Privacy Policy. This includes operating and improving the Platform, providing AI-generated learning services, ensuring security, complying with legal obligations, and resolving disputes.\n\nRetention periods vary depending on:",
        list: [
          "The type of information collected",
          "The purpose for which it is used",
          "Applicable legal or regulatory requirements",
          "Legitimate business and operational needs",
          "Technical requirements for maintaining a secure and reliable Platform",
        ],
        after:
          "We regularly review retention practices and delete or anonymize information when it is no longer needed.",
      },
      {
        title: "5.2 Retention of Wallet and Platform Data",
        content:
          "Because Generalized AI uses wallet-based authentication, we may retain your wallet address and associated Platform activity for as long as your account remains active or as required to support operational, security, and compliance functions.\n\nPlatform activity may include:",
        list: [
          "Course generation prompts",
          "Generated course content",
          "Quiz and exam participation",
          "Course consumption and engagement data",
          "Export activity and feature usage",
        ],
        after:
          "This information is stored within Generalized AI's systems and is not recorded on any blockchain or public ledger. While wallet addresses exist on public blockchain networks, Generalized AI does not publish or store user platform activity on-chain.\n\nWe may retain certain records after you stop using the Platform where retention is reasonably necessary for legal compliance, auditing, fraud prevention, dispute resolution, or other legitimate business purposes.",
      },
      {
        title: "5.3 Data Deletion",
        content:
          "You may request deletion or anonymization of personal information that is within our control, subject to applicable laws and technical limitations.\n\nWe will delete or anonymize information unless retention is required for:",
        list: [
          "Legal or regulatory obligations",
          "Security and fraud prevention",
          "Dispute resolution",
          "System integrity or business continuity",
        ],
        after:
          "Information that exists independently on public blockchain networks (such as wallet addresses) cannot be modified or deleted by us, as we do not control those networks.",
      },
    ],
  },
  {
    id: "security",
    title: "6. Security Measures and Data Protection",
    subsections: [
      {
        title: "6.1 Security Safeguards",
        content:
          "We implement reasonable administrative, technical, and physical safeguards designed to protect information from unauthorized access, disclosure, alteration, or destruction.\n\nThese measures may include:",
        list: [
          "Encryption of data in transit and at rest",
          "Access controls and authentication mechanisms",
          "Secure transmission protocols",
          "Network firewalls and monitoring systems",
          "Periodic security reviews and assessments",
        ],
        after:
          "While we take reasonable steps to protect your information, no system or method of transmission is completely secure, and we cannot guarantee absolute security.",
      },
      {
        title: "6.2 Third-Party Security and User Responsibilities",
        content:
          "We rely on third-party service providers and infrastructure partners to support Generalized AI. While we require these providers to implement appropriate safeguards, we do not control their internal security practices.\n\nBecause authentication is wallet-based, you are responsible for maintaining the security of your wallet, private keys, devices, and access credentials. You are responsible for ensuring that unauthorized parties cannot access your wallet or account.",
      },
      {
        title: "6.3 Incident Response",
        content:
          "If a security incident occurs that may affect the confidentiality, integrity, or availability of your information, we will take reasonable steps to investigate, mitigate potential harm, and prevent recurrence.\n\nWhere required by applicable law, we may notify affected users and relevant authorities. Incident response measures may include system isolation, forensic analysis, enhanced monitoring, and security improvements.",
      },
    ],
  },
  {
    id: "international-transfers",
    title: "7. International Data Transfers",
    subsections: [
      {
        title: "7.1 Cross-Border Processing",
        content:
          "Your information may be transferred to and processed in countries other than your country of residence. These jurisdictions may have data protection laws that differ from those in your region.\n\nSuch transfers may occur when:",
        list: [
          "Data is processed or stored by global infrastructure providers",
          "Platform features rely on internationally distributed services",
          "Support or operational functions are conducted across regions",
        ],
        after:
          "By using the Platform, you acknowledge that your information may be processed in locations subject to different legal frameworks.",
      },
      {
        title: "7.2 Transfer Safeguards",
        content:
          "When transferring information internationally, we implement appropriate safeguards in accordance with applicable privacy laws. These safeguards may include:",
        list: [
          "Standard contractual clauses",
          "Regulatory adequacy determinations",
          "Other legally recognized data transfer mechanisms",
        ],
        after:
          "We take reasonable measures to ensure that your information remains protected regardless of where it is processed.",
      },
    ],
  },
  {
    id: "your-rights",
    title: "8. Your Rights and Choices",
    subsections: [
      {
        title: "8.1 Access and Control Rights",
        content:
          "Depending on your jurisdiction, you may have rights regarding your personal information, including the right to:",
        list: [
          "Access your information",
          "Correct or update inaccurate data",
          "Request deletion or anonymization",
          "Object to or restrict certain processing",
          "Withdraw consent where processing is based on consent",
        ],
        after:
          "Requests may be subject to verification and applicable legal limitations.",
      },
      {
        title: "8.2 Cookie and Tracking Preferences",
        content:
          "You may control or disable cookies and similar technologies through your browser or device settings. Please note that disabling certain cookies may affect Platform functionality and user experience.",
      },
      {
        title: "8.3 Communication Preferences",
        content:
          "You may opt out of non-essential communications by following unsubscribe instructions or contacting us directly. We may still send essential service-related communications, such as security notices or policy updates.",
      },
      {
        title: "8.4 Wallet Management",
        content:
          "You may disconnect your wallet from Generalized AI at any time using your wallet software or the Platform interface. Disconnecting your wallet may limit or prevent access to certain Platform features.\n\nWallet addresses remain on public blockchain networks independent of Generalized AI, and we do not control or delete blockchain-level data.",
      },
      {
        title: "8.5 Account Deletion",
        content:
          "You may request deletion of your account by contacting us. Upon deletion, we will remove or anonymize personal information within our control unless retention is required by law or for legitimate business purposes.\n\nPublic course content generated on Generalized AI may remain accessible for learning and discovery purposes unless otherwise specified.",
      },
    ],
  },
  {
    id: "children",
    title: "9. Children's Privacy",
    content: `The Generalized AI Platform is not intended for use by individuals under the age of 18. We do not knowingly collect personal information from children.

Because Generalized AI relies on wallet-based authentication and does not require users to submit identifying personal information such as age or date of birth, we may not always be able to determine a user's age. If we become aware that we have collected personal information from an individual under the age of 18, we will take reasonable steps to delete such information and may restrict access to the Platform.

If you believe that a minor has accessed the Platform or that we may have collected information from a child, please contact us so that we can take appropriate action.`,
  },
  {
    id: "third-party",
    title: "10. Third-Party Links and Services",
    subsections: [
      {
        title: "10.1 External Links",
        content:
          "The Platform may contain links to third-party websites, tools, or services that are not owned or controlled by Generalized AI. This Privacy Policy does not apply to third-party platforms, and we are not responsible for their content, privacy practices, or data handling policies.\n\nWe encourage you to review the privacy policies of any third-party services you choose to access.",
      },
      {
        title: "10.2 Integrated Services and Infrastructure Providers",
        content:
          "Generalized AI may integrate with third-party services such as cloud hosting providers, analytics platforms, artificial intelligence infrastructure providers, or other tools required to operate and support the Platform.\n\nYour use of such integrated services may be subject to their own privacy policies and terms. While we take reasonable steps to ensure that integrations operate securely and reliably, we do not control the internal data practices of third-party providers.",
      },
      {
        title: "10.3 Public and Community Features",
        content:
          "Because Generalized AI courses are public by default, learning content you generate—such as text lessons, images, quizzes, or course descriptions—may be visible to other users or the general public.\n\nAny information you choose to include in publicly accessible course content is shared at your discretion. Please avoid including personal, sensitive, or confidential information in public course materials.",
      },
    ],
  },
  {
    id: "changes",
    title: "11. Changes to This Privacy Policy",
    content: `We may update this Privacy Policy from time to time to reflect changes in our practices, technologies, legal requirements, or operational needs.

When updates are made, we will post the revised Privacy Policy on the Platform and update the "Effective Date." For material changes, we may provide additional notice through the Platform or other reasonable means.

Your continued use of the Platform after the updated Privacy Policy is posted constitutes your acceptance of the revised terms. If you do not agree with the updated Privacy Policy, you should discontinue use of the Platform.`,
  },
  {
    id: "contact",
    title: "12. Contact Information",
    content: `If you have questions, concerns, or requests regarding this Privacy Policy, our data practices, or your rights, you may contact us at:

Email: hello@generalized.xyz`,
  },
  {
    id: "jurisdiction",
    title: "13. Jurisdiction-Specific Provisions",
    subsections: [
      {
        title: "13.1 European Union and United Kingdom Users",
        content:
          "If you are located in the European Union or the United Kingdom, you may have additional rights under the General Data Protection Regulation (GDPR) or UK GDPR. These rights may include:",
        list: [
          "The right to access and correct your personal data",
          "The right to data portability",
          "The right to object to or restrict certain processing",
          "The right to lodge a complaint with a supervisory authority",
        ],
        after:
          "Our lawful bases for processing personal information may include performance of a contract, legitimate interests, legal compliance, or consent, depending on the circumstances.",
      },
      {
        title: "13.2 California Users",
        content:
          "If you are a California resident, you may have additional rights under the California Consumer Privacy Act (CCPA) and the California Privacy Rights Act (CPRA), including:",
        list: [
          "The right to know what personal information we collect",
          "The right to request deletion of personal information",
          "The right to correct inaccurate personal information",
          "The right to opt out of the sale or sharing of personal information",
        ],
        after:
          "Generalized AI does not sell personal information as defined under California law.",
      },
      {
        title: "13.3 Other Jurisdictions",
        content:
          "Users in other jurisdictions may have additional rights under applicable local data protection or privacy laws. We will honor such rights as required by law and encourage users to contact us with any questions regarding jurisdiction-specific rights.",
      },
    ],
  },
  {
    id: "effective-date",
    title: "Effective Date",
    content:
      "This Privacy Policy is effective as of the date listed on the Platform and applies to information collected from that date forward. We are committed to protecting your privacy and handling your information responsibly and in accordance with applicable laws and industry best practices.",
  },
];

type Subsection = {
  title: string;
  content: string;
  list?: string[];
  after?: string;
};

type Section = {
  id: string;
  title: string;
  content?: string;
  subsections?: Subsection[];
};

function SubsectionBlock({ sub }: { sub: Subsection }) {
  return (
    <div className="space-y-3">
      <h3 className="text-base sm:text-lg font-semibold text-foreground">
        {sub.title}
      </h3>
      <p className="text-sm sm:text-base leading-relaxed text-muted-foreground whitespace-pre-line">
        {sub.content}
      </p>
      {sub.list && (
        <ul className="list-disc pl-6 space-y-1.5">
          {sub.list.map((item, i) => (
            <li
              key={i}
              className="text-sm sm:text-base text-muted-foreground leading-relaxed"
            >
              {item}
            </li>
          ))}
        </ul>
      )}
      {sub.after && (
        <p className="text-sm sm:text-base leading-relaxed text-muted-foreground whitespace-pre-line">
          {sub.after}
        </p>
      )}
    </div>
  );
}

function SectionBlock({ section }: { section: Section }) {
  return (
    <section id={section.id} className="scroll-mt-24 space-y-6 border-l-2 border-border pl-6 hover:border-primary/40 transition-colors">
      <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground border-b border-border pb-3">
        {section.title}
      </h2>
      {section.content && (
        <p className="text-sm sm:text-base leading-relaxed text-muted-foreground whitespace-pre-line">
          {section.content}
        </p>
      )}
      {section.subsections?.map((sub, idx) => (
        <SubsectionBlock key={idx} sub={sub} />
      ))}
    </section>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 w-full">
        {/* Hero */}
        <div className="text-primary">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 pt-16 sm:pt-20 lg:pt-24 pb-6 sm:pb-8">
            <p className="text-xs sm:text-sm tracking-[3px] uppercase text-secondary mb-4">
              Legal
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
              Privacy Policy
            </h1>
            <p className="mt-4 text-sm sm:text-base text-secondary max-w-2xl">
              How Generalized AI collects, uses, and protects your information.
            </p>
            <p className="mt-3 text-xs text-muted-foreground">
              Last updated: February 14, 2026
            </p>
          </div>
        </div>

        {/* Table of Contents + Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 pb-10 sm:pb-14">
          {/* Quick Nav */}
          <nav className="mb-12 p-6 bg-card border border-border rounded-lg">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">
              Table of Contents
            </h2>
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="text-sm text-muted-foreground hover:text-foreground hover:underline underline-offset-4 transition-colors"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {/* Sections */}
          <div className="space-y-12">
            {sections.map((section) => (
              <SectionBlock key={section.id} section={section} />
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
