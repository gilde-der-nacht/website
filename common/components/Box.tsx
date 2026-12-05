import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { WithChildren } from "@common/components/utils";
import { Icon, type IconType } from "@common/components/Icon";
import { IconOnlyButton } from "@common/components/Button";

export type BoxType = "success" | "danger" | "special" | "gray";

type Props = WithChildren & {
  type?: BoxType;
  link?: string;
  linkLabel?: string;
  onClick?: (() => void) | undefined;
  onClose?: (() => void) | undefined;
  icon?: IconType;
  iconRotating?: boolean;
  class?: string;
  style?: string;
};

export function Box(props: Props): JSX.Element {
  return (
    <div
      class={`box-${props.type ?? "gray"} ${props.onClose !== undefined ? "box-with-close" : ""} ${props.class}`}
      onClick={() => props.onClick?.()}
      style={props.style}
    >
      <Show when={props.onClose}>
        {(cb) => (
          <IconOnlyButton onClick={cb()} icon="circle-xmark" kind="gray" />
        )}
      </Show>
      <Show when={props.icon}>
        {(icon) => (
          <Icon icon={icon()} rotating={props.iconRotating === true} />
        )}
      </Show>
      <span>{props.children}</span>
      <Show when={props.link !== undefined && props.linkLabel !== undefined}>
        <a
          href={props.link ?? ""}
          class={`button button-small button-${props.type ?? "gray"}`}
        >
          <Icon icon="arrow-turn-down-right" classes={["event-icon"]} />
          <span> {props.linkLabel}</span>
        </a>
      </Show>
    </div>
  );
}

export function SimpleBox(
  props: Omit<Props, "link" | "linkLabel">,
): JSX.Element {
  return (
    <div
      class={`box-${props.type ?? "gray"} ${props.class}`}
      style={`display: block; ${props.style}`}
    >
      {props.children}
    </div>
  );
}
