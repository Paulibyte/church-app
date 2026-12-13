"use client";
// Generic form wrapper for server actions that return { error } | { ok }.
import { useFormState } from "react-dom";
export type ActionState = { error?: string; ok?: string } | undefined;

export default function ActionForm({ action, children, className, encType }: {
  action: (s: ActionState, fd: FormData) => Promise<ActionState>;
  children: React.ReactNode; className?: string; encType?: string;
}) {
  const [state, formAction] = useFormState(action, undefined);
  return (
    <form action={formAction} className={className} encType={encType}>
      {state?.error && <div className="alert bad">{state.error}</div>}
      {state?.ok && <div className="alert ok">{state.ok}</div>}
      {children}
    </form>
  );
}
