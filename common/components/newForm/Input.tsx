import { Input, InputInteger } from "@common/components/Input";
import { createMemo, createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Reactive } from "@common/utils/reactivity";

export function TextInputField(props: {
  value$: Reactive<string>;
  label: string;
  name: string;
  placeholder?: string;
  type?: "text" | "date" | "email" | "tel" | undefined;
  required?: boolean | undefined;
  showErrors?: "ALWAYS" | "ON_BLUR";
  errors?: string[];
  disabled?: boolean;
  afterUpdate?: () => void;
  onBlur?: () => void;
  ref?: HTMLInputElement;
}): JSX.Element {
  const [isDirty, setDirty] = createSignal(false);
  const alwaysShowErrors = createMemo(() => props.showErrors === "ALWAYS");
  const errors = createMemo(() =>
    alwaysShowErrors() || isDirty() ? (props.errors ?? []) : [],
  );
  return (
    <>
      <Input
        label={props.label}
        placeholder={props.placeholder}
        name={props.name}
        value={props.value$.get()}
        onValueUpdate={(newValue) => {
          props.value$.set(newValue);
          props.afterUpdate?.();
        }}
        onBlur={() => {
          setDirty(true);
          props.onBlur?.();
        }}
        type={props.type}
        required={props.required}
        disabled={props.disabled}
        ref={props.ref}
      />
      <Show when={errors().length > 0}>
        <div style="color: var(--clr-danger-11); font-weight: bold; background-color: white;">
          <For each={errors()}>{(error) => <p>{error}</p>}</For>
        </div>
      </Show>
    </>
  );
}

export function NumberInputField(props: {
  value$: Reactive<number>;
  label: string;
  name: string;
  required?: boolean | undefined;
  min?: number | undefined;
  max?: number | undefined;
  showErrors?: "ALWAYS" | "ON_BLUR";
  errors?: string[];
  disabled?: boolean;
}): JSX.Element {
  const [isDirty, setDirty] = createSignal(false);
  const alwaysShowErrors = props.showErrors === "ALWAYS";
  const errors = () =>
    alwaysShowErrors || isDirty() ? (props.errors ?? []) : [];

  return (
    <>
      <InputInteger
        label={props.label}
        name={props.name}
        value={props.value$.get()}
        onValueUpdate={(newValue) => props.value$.set(newValue)}
        onBlur={() => setDirty(true)}
        required={props.required}
        min={props.min}
        max={props.max}
        disabled={props.disabled}
      />
      <Show when={errors().length > 0}>
        <div style="color: var(--clr-danger-11); font-weight: bold; background-color: white;">
          <For each={errors()}>{(error) => <p>{error}</p>}</For>
        </div>
      </Show>
    </>
  );
}
