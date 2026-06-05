import type { User } from "../lib/api";
import * as m from "../paraglide/messages.js";

type SessionCardProps = {
  user: User;
  onLogout: () => void;
};

export function SessionCard({ user, onLogout }: SessionCardProps) {
  return (
    <section className="rounded-4xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl">
      <p className="text-sm text-slate-400">{m.session_active()}</p>
      <h2 className="mt-2 font-display text-2xl text-starlight">{user.name}</h2>
      <p className="text-sm text-cyan-200">{user.email}</p>
      <button className="button-muted mt-5 w-full" type="button" onClick={onLogout}>
        {m.session_logout()}
      </button>
    </section>
  );
}
