import { CopyEmailButton } from "@/components/ui/copy-email-button";
import { IconLink } from "@/components/ui/icon-button";
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/ui/icons";
import { PillLink } from "@/components/ui/pill-link";
import { contact } from "@/config/contact";

const SOCIALS = [
  { label: "LinkedIn", href: contact.linkedin, icon: <LinkedInIcon /> },
  { label: "GitHub", href: contact.github, icon: <GitHubIcon /> },
  { label: "X", href: contact.x, icon: <XIcon /> },
];

/** Ways to reach Kevin, on every page. */
export function SiteFooter() {
  return (
    <footer className="flex flex-col items-center gap-5 px-6 py-12">
      <h2 className="text-mono-label uppercase">Get in touch with me:</h2>
      <ul className="flex gap-6">
        <li>
          <CopyEmailButton email={contact.email} />
        </li>
        {SOCIALS.map((social) => (
          <li key={social.label}>
            <IconLink {...social} variant="solid" />
          </li>
        ))}
      </ul>
      <PillLink href="/colophon" label="colophon.md" />
    </footer>
  );
}
