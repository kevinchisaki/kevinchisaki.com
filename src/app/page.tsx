import { ProjectCarousel } from "@/components/project-carousel/project-carousel";
import { Intro } from "@/components/site/intro";
import { IconLink } from "@/components/ui/icon-button";
import { PersonIcon } from "@/components/ui/icons";
import { getProjectCards } from "@/lib/content";

export default async function HomePage() {
  const cards = await getProjectCards();

  return (
    // Spans the whole window, so cards run off its edges.
    <div className="col-span-full! -mx-6 flex flex-col gap-7 md:gap-6">
      <div className="flex justify-center px-6">
        <Intro />
      </div>
      <ProjectCarousel
        cards={cards}
        nav={
          <nav aria-label="Primary">
            <IconLink
              href="/about"
              label="About"
              icon={<PersonIcon />}
              variant="ring-lg"
            />
          </nav>
        }
      />
    </div>
  );
}
