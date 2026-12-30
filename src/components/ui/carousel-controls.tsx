import { ArrowLeftIcon, ArrowRightIcon } from "./icons";
import { IconButton } from "./icon-button";
import { PageDots } from "./page-dots";

type CarouselControlsProps = {
  count: number;
  /** The dot to mark, counted from the slide the carousel starts on. */
  current: number;
  onPrevious: () => void;
  onNext: () => void;
};

/** Previous and next buttons for a carousel, with its place in between. */
export function CarouselControls({
  count,
  current,
  onPrevious,
  onNext,
}: CarouselControlsProps) {
  return (
    <div className="flex w-79 items-center justify-between p-1">
      <IconButton
        label="Previous project"
        icon={<ArrowLeftIcon />}
        onClick={onPrevious}
      />
      <PageDots count={count} current={current} />
      <IconButton
        label="Next project"
        icon={<ArrowRightIcon />}
        onClick={onNext}
      />
    </div>
  );
}
