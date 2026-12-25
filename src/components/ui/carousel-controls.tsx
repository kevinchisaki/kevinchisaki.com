import { ArrowLeftIcon, ArrowRightIcon } from "./icons";
import { IconButton } from "./icon-button";

type CarouselControlsProps = {
  onPrevious: () => void;
  onNext: () => void;
};

/** Previous and next buttons for a carousel. */
export function CarouselControls({
  onPrevious,
  onNext,
}: CarouselControlsProps) {
  return (
    <div className="flex gap-2 p-1">
      <IconButton
        label="Previous project"
        icon={<ArrowLeftIcon />}
        onClick={onPrevious}
      />
      <IconButton
        label="Next project"
        icon={<ArrowRightIcon />}
        onClick={onNext}
      />
    </div>
  );
}
