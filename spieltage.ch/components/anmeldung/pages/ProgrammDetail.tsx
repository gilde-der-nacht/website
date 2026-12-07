import { createMemo, For, Match, Show, Switch, type Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Box } from "@common/components/Box";
import { TXT } from "@common/utils/texts";
import { useParams } from "@solidjs/router";
import type {
  Program,
  ProgramPublicEntry,
} from "@lst/components/anmeldung/api/program";
import { RouterLink } from "@common/components/Link";
import { ButtonWithIcon } from "@common/components/Button";
import { formatTime } from "@common/utils/time";
import { getDay } from "@lst/components/anmeldung/constant/time";
import type { ReserveAction } from "@lst/components/anmeldung/api/save";
import { ButtonLink } from "@common/components/ButtonLink";
import { arr, type Reactive } from "@common/utils/reactivity";
import type { Roles } from "@lst/components/anmeldung/api/meta";
import { Temporal } from "@js-temporal/polyfill";
import { type RegistrationUuid, type ReservationUuid } from "@common/utils/ids";
import { Reservation } from "@lst/components/anmeldung/components/Reservation";
import {
  getBookedEntries,
  getConflicts,
} from "@lst/components/anmeldung/utils/conflict";
import { Chip } from "@common/components/Chip";
import { Icon } from "@common/components/Icon";
import { join } from "@common/utils/strings";

export function ProgrammDetail(props: {
  reservations$: Reactive<ReserveAction[]>;
  showLoading$: Reactive<boolean>;
  programData: Accessor<Program>;
  isEditable: boolean;
  secret: RegistrationUuid;
  roles: Roles;
}): JSX.Element {
  const params = useParams();

  function getEntry(): ProgramPublicEntry | undefined {
    return props
      .programData()
      .publicEntries.find((e) => e.timeSlot.uuid === params.uuid);
  }

  return (
    <Show
      when={getEntry()}
      fallback={<Box type="danger">{TXT.error.gameroundUuidError}</Box>}
    >
      {(entry) => (
        <ProgramDetailContent
          reservations$={props.reservations$}
          showLoading$={props.showLoading$}
          entry={entry()}
          myReservations={props.reservations$.get()}
          isEditable={props.isEditable && !entry().isClosed}
          addReservation={(reservation) =>
            props.reservations$.push(reservation)
          }
          removeReservation={(reservationUuid) =>
            arr.remove(props.reservations$, (r) => r.uuid === reservationUuid)
          }
          programData={props.programData}
          secret={props.secret}
          roles={props.roles}
        />
      )}
    </Show>
  );
}

function ProgramDetailContent(props: {
  reservations$: Reactive<ReserveAction[]>;
  showLoading$: Reactive<boolean>;
  entry: ProgramPublicEntry;
  myReservations: ReserveAction[];
  addReservation: (reservation: ReserveAction) => void;
  removeReservation: (reservationUuid: ReservationUuid) => void;
  isEditable: boolean;
  programData: Accessor<Program>;
  secret: RegistrationUuid;
  roles: Roles;
}): JSX.Element {
  const day = createMemo(
    () =>
      getDay(Temporal.PlainDate.from(props.entry.timeSlot.slot.start.day)) ??
      "FRIDAY",
  );

  const startTime = createMemo(() =>
    Temporal.PlainTime.from(props.entry.timeSlot.slot.start.time),
  );
  const endTime = createMemo(() =>
    startTime().add({
      hours: props.entry.timeSlot.slot.duration.hours,
    }),
  );

  const myBookedHours = createMemo(() =>
    getBookedEntries(props.programData().publicEntries, props.secret),
  );

  const conflictsWith = createMemo(() =>
    getConflicts(props.entry, myBookedHours()),
  );

  return (
    <>
      <Show when={conflictsWith().length > 0}>
        <div style="margin-block-end: 0.5rem; display: grid;">
          <Chip kind="danger">
            <Icon icon="triangle-exclamation" /> In Konflikt mit '
            {join(conflictsWith(), "', '", "' und '")}'!
          </Chip>
        </div>
      </Show>
      <div style="display: flex; gap: 1rem; flex-wrap: wrap">
        <div>
          <h3>{props.entry.title}</h3>
        </div>
        <RouterLink
          href="/programm"
          class="button-link"
          style="margin-inline-start: auto;"
        >
          <ButtonWithIcon
            icon="backward"
            label="Zurück zur Programm-Übersicht"
          />
        </RouterLink>
      </div>
      <div class="game-dialog">
        <ul role="list" style="display: grid; gap: 0.5rem;">
          <li>
            <strong style="color: var(--clr-accent-1);">
              Organisiert durch:
            </strong>
            <div>{props.entry.organizer}</div>
          </li>
          <li>
            <strong style="color: var(--clr-accent-1);">Tag, Zeit:</strong>
            <div>
              {TXT.days[day()]}, {formatTime(startTime())} -{" "}
              {formatTime(endTime())} Uhr
            </div>
          </li>
          <li>
            <strong style="color: var(--clr-accent-1);">Kategorien:</strong>
            <div>
              {props.entry.tagNames.length > 0 ? (
                props.entry.tagNames.join(", ")
              ) : (
                <em>keine Kategorien</em>
              )}
            </div>
          </li>
          <Show when={props.entry.materialLanguage.trim()}>
            {(lang) => (
              <li>
                <strong style="color: var(--clr-accent-1);">
                  Material in Sprache:
                </strong>
                <div>{lang()}</div>
              </li>
            )}
          </Show>
          <Show when={props.entry.links.length > 0}>
            <li>
              <strong style="color: var(--clr-accent-1);">Links:</strong>
              <ul role="list" style="display: flex; gap: 0.5rem;">
                <For each={props.entry.links}>
                  {(link) => <ButtonLink label={link.label} link={link.link} />}
                </For>
              </ul>
            </li>
          </Show>
          <li>
            <strong style="color: var(--clr-accent-1);">
              Kurze Beschreibung:
            </strong>
            <div>{props.entry.shortDescription}</div>
          </li>
          <li>
            <strong style="color: var(--clr-accent-1);">
              Lange Beschreibung:
            </strong>
            <div>
              {props.entry.longDescription.trim().length > 0 ? (
                props.entry.longDescription
              ) : (
                <em>Keine lange Beschreibung...</em>
              )}
            </div>
          </li>
          <Show when={props.entry.participation.seats.kind === "UNLIMITED"}>
            <li>
              <strong style="color: var(--clr-accent-1);">Teilnahme:</strong>
              <div>
                <em>Teilnahme ohne Anmeldung möglich.</em>
              </div>
            </li>
          </Show>
        </ul>
        <Switch>
          <Match when={props.entry.participation.seats.kind === "LIMITED"}>
            <div style="display: flex; flex-direction: column; gap: 1rem;">
              <Reservation
                reservations$={props.reservations$}
                entry={props.entry}
                addReservation={props.addReservation}
                removeReservation={props.removeReservation}
                myReservations={props.myReservations}
                roles={props.roles}
                secret={props.secret}
                showLoading$={props.showLoading$}
                isEditable={props.isEditable}
              />
            </div>
          </Match>
        </Switch>
      </div>
    </>
  );
}
