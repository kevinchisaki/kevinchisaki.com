import { GridIcon, StackIcon } from "@/components/ui/icons";
import { toggleStyles } from "@/components/ui/page-nav-toggle.styles";

type SegmentState = "rest" | "selected" | "hover" | "focus";

/* Hover and focus can't be held open for review, so force their styles here. */
const FORCED: Record<SegmentState, string> = {
  rest: "",
  selected: toggleStyles.selected,
  hover: "bg-zinc-700/50",
  focus: "outline-2 outline-offset-2 outline-fg",
};

/* Same order as the Component Sheet. */
const STATES: { name: string; segments: [SegmentState, SegmentState] }[] = [
  { name: "First selected", segments: ["selected", "rest"] },
  { name: "Second selected", segments: ["rest", "selected"] },
  { name: "Hover", segments: ["selected", "hover"] },
  { name: "Focus visible", segments: ["selected", "focus"] },
];

const CONTENT = {
  text: ["Work", "About"],
  icon: [<StackIcon key="stack" />, <GridIcon key="grid" />],
} as const;

/** Every state of a variant as a static picture, to compare with Paper. */
export function StateSamples({ variant }: { variant: "text" | "icon" }) {
  const { track, segment } = toggleStyles;

  return (
    <ul className="flex flex-wrap gap-12">
      {STATES.map(({ name, segments }) => (
        <li key={name} className="flex flex-col gap-3">
          <div aria-hidden className={track}>
            {segments.map((state, index) => (
              <span
                key={index}
                className={`${segment.base} ${segment[variant]} ${FORCED[state]}`}
              >
                {CONTENT[variant][index]}
              </span>
            ))}
          </div>
          <p className="text-mono text-fg-muted">{name}</p>
        </li>
      ))}
    </ul>
  );
}
