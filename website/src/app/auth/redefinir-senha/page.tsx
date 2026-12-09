"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { HeadingTitle } from "@/components/ui/heading";
import { FieldError } from "@/components/ui/field";
import { ThemeToggle } from "@/components/theme-toggle";

type Status = "checking" | "ready" | "invalid";

/**
 * Destino do link de "Esqueci a senha" (resetPasswordForEmail na tela de login).
 * O cliente do Supabase troca o `?code=` da URL por uma sessão ao inicializar;
 * com a sessão ativa, a pessoa grava a senha nova com updateUser.
 */
export default function RedefinirSenhaPage() {
  const [supabase] = useState(() => createClient());
  const [status, setStatus] = useState<Status>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linkError = params.get("error") || params.get("error_description");
    // getSession aguarda a troca do código feita na inicialização do cliente.
    supabase.auth.getSession().then(({ data: { session } }) => {
      setStatus(session && !linkError ? "ready" : "invalid");
    });
  }, [supabase]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (password !== confirm) {
      setError("As senhas não coincidem.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(
        updateError.code === "same_password"
          ? "A senha nova precisa ser diferente da anterior."
          : "Não foi possível salvar a senha. Peça um link novo e tente de novo.",
      );
      setSubmitting(false);
      return;
    }
    window.location.href = "/docs";
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative min-h-screen flex items-center justify-center bg-background px-4 outline-none"
    >
      <ThemeToggle className="absolute top-3 right-3" />
      <div className="max-w-sm w-full space-y-8">
        <div className="text-center space-y-1">
          <HeadingTitle as="h1" size="default" className="text-center">
            Redefinir senha
          </HeadingTitle>
          <p className="text-sm text-muted-foreground">
            {status === "invalid"
              ? "Este link expirou ou já foi usado."
              : "Escolha a senha nova da sua conta."}
          </p>
        </div>

        {status === "invalid" ? (
          <p className="text-sm text-muted-foreground text-center">
            Volte ao login e use{" "}
            <span className="text-foreground">Esqueci a senha</span> para receber
            um link novo.{" "}
            <a
              href="/login"
              className="text-foreground hover:underline rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-foreground"
            >
              Ir para o login
            </a>
          </p>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <fieldset disabled={submitting || status !== "ready"} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="password">Senha nova</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    size="sm"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(null); }}
                    autoComplete="new-password"
                    autoFocus
                    aria-invalid={error ? true : undefined}
                    className="pr-16"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-pressed={showPassword}
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    className="absolute right-2 top-1/2 flex min-h-6 -translate-y-1/2 items-center rounded-sm px-1 text-muted-foreground hover:text-foreground transition-colors text-xs cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-foreground"
                  >
                    {showPassword ? "Ocultar" : "Mostrar"}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirm">Confirme a senha</Label>
                <Input
                  id="confirm"
                  type={showPassword ? "text" : "password"}
                  size="sm"
                  placeholder="••••••••"
                  value={confirm}
                  onChange={(e) => { setConfirm(e.target.value); setError(null); }}
                  autoComplete="new-password"
                  aria-invalid={error ? true : undefined}
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                loading={submitting || status === "checking"}
                loadingText={status === "checking" ? "Verificando link…" : "Salvando…"}
              >
                Salvar senha
              </Button>
            </fieldset>

            {error && <FieldError className="pl-0 text-center">{error}</FieldError>}
          </form>
        )}
      </div>
    </main>
  );
}
