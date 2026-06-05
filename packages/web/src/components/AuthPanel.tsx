import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { LoginInput, RegisterInput } from "../lib/schemas";
import { createLoginSchema, createRegisterSchema } from "../lib/schemas";
import * as m from "../paraglide/messages.js";

type AuthPanelProps = {
  isLoading: boolean;
  error: string | undefined;
  onLogin: (input: LoginInput) => Promise<void>;
  onRegister: (input: RegisterInput) => Promise<void>;
};

type AuthFormValues = LoginInput & {
  name?: string;
};

export function AuthPanel({ isLoading, error, onLogin, onRegister }: AuthPanelProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [expanded, setExpanded] = useState(false);
  const schema = mode === "login" ? createLoginSchema() : createRegisterSchema();
  const form = useForm<AuthFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      password: "",
      name: "",
    },
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      if (mode === "login") {
        await onLogin(values as LoginInput);
        return;
      }

      await onRegister(values as RegisterInput);
    } catch {
      return;
    }
  });

  if (!expanded) {
    return (
      <section className="rounded-4xl border border-white/10 bg-ink/80 p-6 shadow-2xl shadow-cyan-950/30 backdrop-blur-xl">
        <p className="text-xs uppercase tracking-[0.35em] text-cyan-300">{m.auth_guest_kicker()}</p>
        <h2 className="mt-2 font-display text-2xl text-starlight">{m.auth_guest_title()}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">{m.auth_guest_description()}</p>
        <div className="mt-5 grid gap-2">
          <button
            className="button-primary"
            type="button"
            onClick={() => {
              setMode("login");
              setExpanded(true);
            }}
          >
            {m.auth_login_cta()}
          </button>
          <button
            className="button-muted"
            type="button"
            onClick={() => {
              setMode("register");
              setExpanded(true);
            }}
          >
            {m.auth_register_cta()}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-4xl border border-white/10 bg-ink/80 p-6 shadow-2xl shadow-cyan-950/30 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-cyan-300">
            {m.auth_access_kicker()}
          </p>
          <h2 className="mt-2 font-display text-2xl text-starlight">
            {mode === "login" ? m.auth_login_title() : m.auth_register_title()}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">{m.auth_form_description()}</p>
        </div>
        <button
          className="rounded-full border border-white/15 px-4 py-2 text-sm text-slate-200 transition hover:border-cyan-300 hover:text-cyan-200"
          type="button"
          onClick={() => {
            form.clearErrors();
            setMode((current) => (current === "login" ? "register" : "login"));
          }}
        >
          {mode === "login" ? m.auth_switch_to_register() : m.auth_switch_to_login()}
        </button>
      </div>

      <form className="mt-6 grid gap-4" onSubmit={submit}>
        {mode === "register" ? (
          <label className="grid gap-2 text-sm text-slate-300">
            {m.auth_name_label()}
            <input className="field" {...form.register("name")} autoComplete="name" />
            <FieldError message={form.formState.errors.name?.message} />
          </label>
        ) : null}

        <label className="grid gap-2 text-sm text-slate-300">
          {m.auth_email_label()}
          <input className="field" {...form.register("email")} autoComplete="email" />
          <FieldError message={form.formState.errors.email?.message} />
        </label>

        <label className="grid gap-2 text-sm text-slate-300">
          {m.auth_password_label()}
          <input
            className="field"
            type="password"
            {...form.register("password")}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
          <FieldError message={form.formState.errors.password?.message} />
        </label>

        {error ? (
          <p className="rounded-2xl bg-red-500/10 p-3 text-sm text-red-200">{error}</p>
        ) : null}

        <button className="button-primary" type="submit" disabled={isLoading}>
          {isLoading
            ? m.auth_processing()
            : mode === "login"
              ? m.auth_submit_login()
              : m.auth_submit_register()}
        </button>
      </form>
    </section>
  );
}

function FieldError({ message }: { message: string | undefined }) {
  return message ? <span className="text-xs text-red-300">{message}</span> : null;
}
