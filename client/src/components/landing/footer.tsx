import { Github, Globe, Mail } from "lucide-react";
import { Logo } from "./logo";

const FOOTER_COLUMNS = [
  {
    heading: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#how-it-works" },
      { label: "Workspace", href: "#workspace" },
      { label: "Benefits", href: "#benefits" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Help center", href: "#top" },
      { label: "Study guides", href: "#top" },
      { label: "Community", href: "#top" },
      { label: "Blog", href: "#top" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "#top" },
      { label: "Careers", href: "#top" },
      { label: "Contact", href: "#top" },
      { label: "Privacy", href: "#top" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-lavender px-4 pt-14 pb-10 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div className="flex flex-col items-start gap-3">
            <Logo />
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Made for students who finish what they start.
            </p>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading} className="flex flex-col gap-3">
              <h3 className="font-display text-sm font-semibold text-foreground">
                {col.heading}
              </h3>
              <ul className="flex flex-col gap-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            © 2026 StructTube. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            {[
              { label: "StructTube website", icon: Globe, href: "#top" },
              { label: "Contact StructTube", icon: Mail, href: "mailto:hello@structtube.study" },
              { label: "StructTube on GitHub", icon: Github, href: "#top" },
            ].map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
