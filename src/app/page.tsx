import { ProjectCarousel } from "@/components/project-carousel/project-carousel";
import { Intro } from "@/components/site/intro";
import { getProjectCards } from "@/lib/content";

export default async function HomePage() {
  const cards = await getProjectCards();

  return (
    // Spans the whole window, so cards run off its edges.
    <div className="col-span-full! -mx-6 flex flex-col gap-12.5 md:gap-18.5">
      <div className="flex justify-center px-6">
        <Intro />
      </div>
      <ProjectCarousel cards={cards} />
    </div>
  );
}
