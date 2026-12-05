import type { JSX } from "@solidjs/web";
import { createMemo } from "solid-js";

const ICONS = [
  "arrow-down",
  "arrow-right",
  "arrow-turn-down-right",
  "backward",
  "calendar-days",
  "calendar-range",
  "circle-check",
  "circle-max",
  "circle-plus",
  "circle-question",
  "circle-minus",
  "circle-xmark",
  "chevrons-right",
  "dice-d20",
  "floppy-disk-circle-arrow-right",
  "forward",
  "gear",
  "grid-2-plus",
  "hand-heart",
  "link",
  "list",
  "list-radio",
  "location-dot",
  "location-smile",
  "mailbox",
  "message-pen",
  "money-check-pen",
  "moon-stars",
  "paper-plane",
  "pencil",
  "person-to-portal",
  "rotate-left",
  "sun-bright",
  "spinner",
  "square-check",
  "tags",
  "ticket",
  "ticket-simple",
  "trash",
  "triangle-exclamation",
  "xmark",
] as const;
export type IconType = (typeof ICONS)[number];

export function Icon(props: {
  icon: IconType;
  rotating?: boolean;
  classes?: string[];
  style?: string;
}): JSX.Element {
  const classes = createMemo(() => {
    const cls = (props.classes ?? []).concat([
      "fa-duotone",
      `fa-${props.icon}`,
    ]);
    if (props.rotating === true) {
      cls.push("rotating");
    }
    return cls;
  });
  return <i class={classes()} style={props.style}></i>;
}
