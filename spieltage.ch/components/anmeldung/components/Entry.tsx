import { Match, Show, Switch } from "solid-js";
import type { JSX } from "@solidjs/web";
import { TXT } from "@common/utils/texts";
import { ellipsis } from "@common/components/utils";
import { getDay } from "@lst/components/anmeldung/constant/time";
import { durationToTemporal, formatTime } from "@common/utils/time";
import { DESCR_SHORT_MAX_CHAR } from "@lst/components/anmeldung/constant/validation";
import type { ProgramPublicEntry } from "@lst/components/anmeldung/api/program";
import type { Roles } from "@lst/components/anmeldung/api/meta";
import { UNAUTHORIZED } from "@common/utils/shared";
import { Icon } from "@common/components/Icon";
import type { LinkComponent } from "@common/components/Link";
import { Chip } from "@common/components/Chip";
import { join } from "@common/utils/strings";
import type { RegistrationUuid } from "@common/utils/ids";

export const RESERVED_SEAT: number = 0;

export function Entry(props: {
  entry: ProgramPublicEntry;
  basePath: string;
  roles: Roles;
  isPublicSite: boolean;
  link: LinkComponent;
  conflictsWith: string[];
  secret: RegistrationUuid | null;
}): JSX.Element {
  function freeSeats(): number | null {
    if (props.entry.participation.seats.kind === "UNLIMITED") {
      return null;
    }
    return (
      Math.max(
        props.entry.participation.seats.max -
          (typeof props.entry.participation.reserved === "number"
            ? props.entry.participation.reserved
            : props.entry.participation.reserved.length),
        0,
      ) - RESERVED_SEAT
    );
  }

  function isReserved(): boolean {
    return [
      ...props.entry.participation.reserved,
      ...props.entry.participation.waiting,
    ].some((entry) => props.secret?.startsWith(entry.groupId));
  }

  function classes(): string {
    const cls: string[] = ["event-entry"];
    if (
      (isReserved() || props.entry.myEntry) &&
      props.conflictsWith.length > 0
    ) {
      cls.push("danger");
    } else if (isReserved()) {
      cls.push("success");
    } else if (props.entry.myEntry) {
      cls.push("success");
    } else if (freeSeats() === 0) {
      cls.push("gray");
    }
    return cls.join(" ");
  }

  const { day, startTime, endTime } = durationToTemporal(
    props.entry.timeSlot.slot,
  );

  return (
    <li class={classes()}>
      <div>
        <h3 class="event-title">{props.entry.title}</h3>
      </div>
      <div class="event-details">
        <Show when={props.entry.myEntry}>
          <div style="margin-block-end: 0.5rem;">
            <Chip kind="success">Spielleitung</Chip>
          </div>
        </Show>
        <Show when={props.conflictsWith.length > 0}>
          <Chip
            kind={props.entry.myEntry || isReserved() ? "danger" : "special"}
          >
            <Icon icon="triangle-exclamation" /> In Konflikt mit '
            {join(props.conflictsWith, "', '", "' und '")}'!
          </Chip>
        </Show>
        <Show when={freeSeats() === 0}>
          <Chip kind={"gray"}>keine freien Plätze mehr</Chip>
        </Show>
        <div class="event-tags">
          <strong>Organisiert durch:</strong>
          {props.entry.organizer}
        </div>
        <div class="event-tags">
          <strong>Tag, Zeit:</strong>
          <span>
            {TXT.days[getDay(day) ?? "FRIDAY"]}, {formatTime(startTime)} -{" "}
            {formatTime(endTime)} Uhr
          </span>
        </div>
        <div class="event-tags">
          <Switch fallback={<strong>Teilnahme ohne Anmeldung möglich.</strong>}>
            <Match when={freeSeats() !== null}>
              <strong>Freie Plätze:</strong>{" "}
              <span>
                {" "}
                {freeSeats()} (von{" "}
                {(props.entry.participation.seats as any).max})
                <Show
                  when={
                    props.roles.includes("admin") &&
                    props.entry.participation.waiting.length > 0
                  }
                >
                  {" "}
                  |{" "}
                  <em style="color: var(--clr-danger-10);">
                    <strong>Warteliste:</strong>{" "}
                    {props.entry.participation.waiting.length}
                  </em>
                </Show>
              </span>{" "}
            </Match>
          </Switch>
        </div>
        <div class="event-tags">
          <strong>Kategorien:</strong>{" "}
          {props.entry.tagNames.length > 0 ? (
            props.entry.tagNames.join(", ")
          ) : (
            <em>keine Kategorien</em>
          )}
        </div>
        {props.entry.materialLanguage.trim().length > 0 ? (
          <div class="event-tags">
            <strong>Material in Sprache:</strong>
            {props.entry.materialLanguage}
          </div>
        ) : null}
      </div>
      <div class="event-description content">
        <p>
          <strong>Kurzbeschreibung:</strong>
          <br />
          {ellipsis(props.entry.shortDescription, DESCR_SHORT_MAX_CHAR)}
        </p>
      </div>
      <ul role="list" class="event-links">
        <Show
          when={
            props.roles.includes("admin") &&
            props.entry.secretForEditing !== UNAUTHORIZED
          }
        >
          <li>
            <a
              href={`/meine-anmeldung/#/erstellen/${props.entry.uuid}?secret=${props.entry.secretForEditing}`}
              target="_blank"
              class="event-link"
            >
              <span>
                <Icon icon="pencil" /> Editieren
              </span>
            </a>
          </li>
        </Show>
        <li>
          {props.link({
            href: props.isPublicSite
              ? "/anmeldung"
              : `${props.basePath}/${props.entry.timeSlot.uuid}`,
            class: "button-link",
            children: (
              <button class="event-link">
                <span>Details & Teilnahme</span>
              </button>
            ),
          })}
        </li>
      </ul>
    </li>
  );
}
