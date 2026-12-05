import { createMemo, Show, type Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import { createStore, type Store } from "solid-js";
import { Box } from "@common/components/Box";
import {
  Dialog,
  initDialogStore,
  type DialogStore,
} from "@common/components/Dialog";
import { Button, ButtonWithIcon } from "@common/components/Button";
import { TextInputField } from "@common/components/Components";
import { TXT } from "@common/utils/texts";
import { initTextInput } from "@common/components/form";
import type { Contact, Save } from "@lst/components/anmeldung/api/save";
import { elysium } from "@common/components/utils";
import { z } from "astro/zod";
import { useSearchParams } from "@solidjs/router";
import type { Program } from "@lst/components/anmeldung/api/program";
import { Timeview } from "@lst/components/anmeldung/components/Timeview";
import { type Reactive } from "@common/utils/reactivity";
import { Checkbox } from "@common/components/newForm/Checkbox";
import type { RegistrationUuid } from "@common/utils/ids";

export function Zusammenfassung(props: {
  save$: Reactive<Save>;
  programData: Accessor<Program>;
  secret: RegistrationUuid;
  isEditable: boolean;
}): JSX.Element {
  return (
    <div style="display: grid; gap: 1rem;">
      <Contact
        contact$={props.save$.sub("contact")}
        isEditable={props.isEditable}
      />
      <Checkbox
        label="Schickt mir bitte E-Mails, wenn neue Programmpunkte veröffentlicht werden."
        checked$={props.save$.sub("config").sub("wantsUpdates")}
        name="wantsUpdates"
        value="wantsUpdates"
      />

      <Timeview
        save$={props.save$}
        programData={props.programData}
        secret={props.secret}
      />
    </div>
  );
}

function Contact(props: {
  contact$: Reactive<Contact>;
  isEditable: boolean;
}): JSX.Element {
  const [dialogStore, setDialogStore] = createStore(initDialogStore());

  return (
    <Box>
      {
        // Show not really necesary, but I have some bug where the contact edit dialog does not get reset when closed. This is the hacky, fast solution for now.
      }
      <Show when={dialogStore.open}>
        <ContactEditDialog
          contact$={props.contact$}
          dialogStore={dialogStore}
        />
      </Show>
      <div style="display: grid; gap: 1rem;">
        <h3>Meine Kontaktdaten</h3>
        <p>
          <strong>Name:</strong> {props.contact$.get().name}
        </p>
        <p>
          <strong>E-Mail:</strong> {props.contact$.get().email}
        </p>
        <p>
          <strong>Handynummer:</strong> {props.contact$.get().mobile}
        </p>

        <Show when={props.isEditable}>
          <div>
            <ButtonWithIcon
              icon="pencil"
              label="Kontaktdaten editieren"
              onClick={() =>
                setDialogStore((draft) => {
                  draft.open = true;
                })
              }
            />
          </div>
        </Show>
      </div>
    </Box>
  );
}

type EmailDuplicateStore =
  | {
      kind: "CHECKING";
    }
  | {
      kind: "IDLE";
      isDuplicate: boolean;
    };

function ContactEditDialog(props: {
  contact$: Reactive<Contact>;
  dialogStore: Store<DialogStore>;
}): JSX.Element {
  const [searchParams] = useSearchParams();

  const [formStore] = createStore(() => {
    return {
      name: initTextInput(props.contact$.get().name),
      email: initTextInput(props.contact$.get().email),
      mobile: initTextInput(props.contact$.get().mobile),
    };
  });

  const [emailIsDuplicate, setEmailIsDuplicate] =
    createStore<EmailDuplicateStore>({
      kind: "IDLE",
      isDuplicate: false,
    });

  const errors = createMemo(() => {
    const err: { name: string[]; email: string[] } = {
      name: [],
      email: [],
    };

    if (formStore.name.value.trim().length === 0) {
      err.name.push(TXT.mandatoryField);
    }

    if (formStore.email.value.trim().length === 0) {
      err.email.push(TXT.mandatoryField);
    } else if (!formStore.email.value.includes("@")) {
      err.email.push(TXT.invalidEmail);
    }

    if (emailIsDuplicate.kind === "IDLE" && emailIsDuplicate.isDuplicate) {
      err.email.push("Diese E-Mail wird bereits verwendet.");
    }

    return { ...err, hasErrors: err.name.length + err.email.length > 0 };
  });

  const [_, setDialogStore] = createStore(props.dialogStore);

  return (
    <Dialog
      store={props.dialogStore}
      title="Kontaktdaten editieren"
      onClose={() => {}}
      size="medium"
    >
      <form novalidate>
        <TextInputField
          store={formStore.name}
          label="Name"
          name="name"
          showErrors="ON_BLUR"
          errors={errors().name}
        />
        <TextInputField
          store={formStore.email}
          label="E-Mail"
          name="email"
          showErrors="ALWAYS"
          errors={errors().email}
          onUpdate={() =>
            setEmailIsDuplicate(
              (draft) =>
                (draft = { ...draft, kind: "IDLE", isDuplicate: false }),
            )
          }
        />
        <TextInputField
          store={formStore.mobile}
          label="Handynummer"
          name="mobile"
        />
        <Button
          label="Speichern"
          disabled={errors().hasErrors || emailIsDuplicate.kind === "CHECKING"}
          onClick={async () => {
            if (!errors().hasErrors) {
              setEmailIsDuplicate((draft) => {
                draft.kind = "CHECKING";
              });

              const secret = searchParams["secret"];
              const result = await fetch(
                elysium(
                  `/lst27/check-email?email=${formStore.email.value}&secret=${secret}`,
                ),
              );

              if (!result.ok) {
                setEmailIsDuplicate(
                  (draft) =>
                    (draft = { ...draft, kind: "IDLE", isDuplicate: true }),
                );
                return;
              }

              const data = (await result.json()) as unknown;
              const parsed = checkEmailDuplicateSchema.safeParse(data);
              if (!parsed.success) {
                setEmailIsDuplicate(
                  (draft) =>
                    (draft = { ...draft, kind: "IDLE", isDuplicate: true }),
                );
                return;
              }

              if (parsed.data.kind === "FAILURE") {
                setEmailIsDuplicate(
                  (draft) =>
                    (draft = { ...draft, kind: "IDLE", isDuplicate: true }),
                );
                return;
              }

              setEmailIsDuplicate(
                (draft) =>
                  (draft = { ...draft, kind: "IDLE", isDuplicate: false }),
              );

              props.contact$.set({
                name: formStore.name.value,
                email: formStore.email.value,
                mobile: formStore.mobile.value,
              });

              setDialogStore((draft) => {
                draft.open = false;
              });
            }
          }}
        />
      </form>
    </Dialog>
  );
}

const checkEmailDuplicateSchema = z.union([
  z.object({ kind: z.literal("SUCCESS") }),
  z.object({ kind: z.literal("FAILURE") }),
]);
