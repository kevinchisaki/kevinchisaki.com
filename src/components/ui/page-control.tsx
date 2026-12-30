import { PageDots } from "./page-dots";

type PageControlProps = {
  count: number;
  /** The dot to mark, counted from the slide the carousel starts on. */
  current: number;
  onPrevious: () => void;
  onNext: () => void;
};

const half = "absolute inset-y-0 w-1/2 cursor-pointer";

/**
 * Page dots that also work as buttons, like the ones on iOS: tap left of the
 * center to go back and right of it to go on. For places without room for
 * arrows, so nobody has to swipe.
 */
export function PageControl({
  count,
  current,
  onPrevious,
  onNext,
}: PageControlProps) {
  return (
    <div className="relative flex h-11 w-50 items-center justify-center">
      <PageDots count={count} current={current} />
      <button
        type="button"
        aria-label="Previous project"
        onClick={onPrevious}
        className={`${half} left-0 rounded-l-full`}
      />
      <button
        type="button"
        aria-label="Next project"
        onClick={onNext}
        className={`${half} right-0 rounded-r-full`}
      />
    </div>
  );
}
