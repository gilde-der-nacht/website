import type { JSX } from "@solidjs/web";
import type { WithChildren } from "@common/components/utils";
import { useNavigate } from "@solidjs/router";
import "core-js/full/url";

export function RouterLink(
  props: WithChildren<{ href: string; class?: string; style?: string }>,
): JSX.Element {
  return (
    <a
      href={ensureSecret(props.href, true)}
      class={props.class}
      style={props.style}
    >
      {props.children}
    </a>
  );
}

export function BrowserLink(
  props: WithChildren<{ href: string; class?: string; style?: string }>,
): JSX.Element {
  return (
    <a href={props.href} class={props.class} style={props.style}>
      {props.children}
    </a>
  );
}

export type LinkComponent = typeof RouterLink | typeof BrowserLink;

export function useLink(): (path: string) => void {
  const navigate = useNavigate();
  return (path) => {
    navigate(ensureSecret(path));
  };
}

function ensureSecret(path: string, isRouter: boolean = false): string {
  const url = URL.parse(location.toString().replace("#/", "")); // bit hacky to work with Solid Router
  const secret = url?.searchParams.get("secret") ?? null;
  return secret === null
    ? path
    : `${isRouter ? "#" : ""}${path}?secret=${secret}`;
}
