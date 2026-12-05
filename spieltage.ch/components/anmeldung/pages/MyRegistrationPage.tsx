import { Box } from "@common/components/Box";
import { Errored, Loading, createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
import "@lst/components/anmeldung/anmeldung.scss";
import { loadSave } from "@lst/components/anmeldung/api/save";
import { TXT } from "@common/utils/texts";
import { unpackUnion } from "@common/components/utils";
import { Router } from "@lst/components/anmeldung/components/Router";
import { unsafeToRegistrationUuid } from "@common/utils/ids";
import "core-js/full/url";

function LoadingBox(): JSX.Element {
  return <Box>{TXT.loading.registration}</Box>;
}

export function MeineAnmeldungWrapper(): JSX.Element {
  const url = URL.parse(location.toString().replace("#/", "")); // bit hacky to work with Solid Router
  const secret = unsafeToRegistrationUuid(
    url?.searchParams.get("secret") ?? "no-secret-found",
  );
  const branch = createMemo(async () => {
    const save = await loadSave(secret);
    const { kind, value } = unpackUnion(save);

    switch (kind) {
      case "SUCCESS": {
        return <Router initState={value.data} secret={secret} />;
      }
      case "FAILURE": {
        if (value.reason === "SECRET_INVALID") {
          return <Box type="danger">{TXT.error.secretError}</Box>;
        }
        return <Box type="danger">{TXT.error.ourMistake}</Box>;
      }
    }
  });

  return (
    <Errored
      fallback={(err) => {
        console.error(err());
        return <Box type="danger">{TXT.error.general}</Box>;
      }}
    >
      <Loading fallback={<LoadingBox />}>{branch()}</Loading>
    </Errored>
  );
}
