"use client";

import { HELPER, saveRoundsAsHelper } from "./api";
import Rounds from "./Rounds";
import { CodeForm, useTeamCode } from "./teamCode";

/** For someone the site admin asked to fill in rounds. They have a code and see nothing else of the admin page. */
export default function RoundsHelper() {
  const { code, keep, forget } = useTeamCode(HELPER);
  if (!code) return <><p>Enter the helper code you were given.</p><CodeForm school={HELPER} label="Helper code" keep={keep} /></>;
  return (
    <>
      <Rounds save={(spots) => saveRoundsAsHelper(code, spots)} />
      <p><button type="button" className="link" onClick={forget}>Forget the code on this device</button></p>
    </>
  );
}
