import { Link } from "wouter";
import { Shield, Github, Twitter, Linkedin } from "lucide-react";

const footerSections = [
  {
    title: "Features",
    links: [
      { label: "GitHub Analysis", href: "#features" },
      { label: "Live Site Testing", href: "#features" },
      { label: "PRD Reviews", href: "#features" },
      { label: "Skill Mapping", href: "#features" }
    ]
  },
  {
    title: "Privacy",
    links: [
      { label: "Data Policy", href: "#privacy" },
      { label: "Sharing Controls", href: "#privacy" },
      { label: "Delete Data", href: "#privacy" },
      { label: "Security", href: "#privacy" }
    ]
  },
  {
    title: "Support",
    links: [
      { label: "Documentation", href: "#docs" },
      { label: "API Reference", href: "#docs" },
      { label: "Help Center", href: "#docs" },
      { label: "Contact", href: "#docs" }
    ]
  }
];

const socialLinks = [
  { icon: Github, href: "#", label: "GitHub" },
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Linkedin, href: "#", label: "LinkedIn" }
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link href="/" className="flex items-center space-x-3 mb-4" data-testid="link-footer-home">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                <Shield className="text-white w-4 h-4" />
              </div>
              <span className="font-bold text-xl">Proof Portfolio</span>
            </Link>
            <p className="text-muted-foreground text-sm" data-testid="text-footer-tagline">
              Show your work safely. Build trust through transparent skill demonstration.
            </p>
          </div>

          {footerSections.map((section) => (
            <div key={section.title}>
              <h4 className="font-semibold mb-4" data-testid={`text-footer-section-${section.title.toLowerCase()}`}>
                {section.title}
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {section.links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith('#') ? (
                      <a 
                        href={link.href} 
                        className="hover:text-foreground transition-colors"
                        data-testid={`link-footer-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link 
                        href={link.href}
                        className="hover:text-foreground transition-colors"
                        data-testid={`link-footer-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-border mt-8 pt-8 flex items-center justify-between">
          <p className="text-sm text-muted-foreground" data-testid="text-footer-copyright">
            © 2024 Proof Portfolio. All rights reserved.
          </p>
          <div className="flex items-center space-x-4">
            {socialLinks.map((social) => {
              const IconComponent = social.icon;
              return (
                <a 
                  key={social.label}
                  href={social.href} 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  data-testid={`link-footer-social-${social.label.toLowerCase()}`}
                  aria-label={social.label}
                >
                  <IconComponent className="w-4 h-4" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
