import { Fragment } from "react";

/** Filenames rarely have spaces: offer line breaks after _ - . so they never split mid-word. */
export const breakable = (name: string) =>
  name.split(/(?<=[_\-.])/).map((part, i) => (
    <Fragment key={i}>
      {part}
      <wbr />
    </Fragment>
  ));
