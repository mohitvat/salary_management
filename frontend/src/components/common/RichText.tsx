// Shows text where **words** are bold.
import { Fragment } from "react";

export function RichText({ children }: { children: string }) {
  return (
    <>
      {children.split("**").map((part, i) => (i % 2 === 1 ? <b key={i}>{part}</b> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}
