import type { ProjectCardData } from "@/lib/project-meta";

/**
 * The Craft card that closes the project carousel. It links to the playground
 * rather than a project, so it lives here instead of in content/work.
 */
export const craftCard: ProjectCardData = {
  slug: "craft",
  href: "/craft",
  title: "Explore my craft",
  blurb: "My playground, my place to make mistakes, and learn",
  kind: "craft",
  theme: "light",
  order: 7,
};
