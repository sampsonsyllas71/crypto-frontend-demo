import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "../components/common/Container";
import Button from "../components/common/Button";
import { apiFetch, parseJson } from "../lib/api";
import { useAuth } from "../context/AuthContext";

function SignUp() {
  const navigate = useNavigate();
  const { setUserFromAuthResponse, refreshUser } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const name = [firstName, lastName].filter(Boolean).join(" ").trim();
    if (!name) {
      setError("Please enter your name.");
      return;
    }
    setPending(true);
    try {
      const res = await apiFetch("/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });
      const data = await parseJson<{
        success?: boolean;
        message?: string;
        user?: { id?: string; name?: string; email?: string };
      }>(res);
      if (!res.ok || !data.success || !data.user?.email) {
        setError(
          (typeof data.message === "string" && data.message) ||
            "Could not create your account."
        );
        return;
      }
      setUserFromAuthResponse({
        id: String(data.user.id ?? ""),
        name: data.user.name ?? name,
        email: data.user.email,
      });
      await refreshUser();
      navigate("/", { replace: true });
    } catch {
      setError("Network error. Is the API running?");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="pb-20">
      <Container className="grid min-h-[70vh] place-items-center py-10">
        <div className="w-full max-w-lg space-y-6 rounded-3xl border border-slate-200 bg-white p-8">
          <div className="space-y-2 text-center">
            <h1 className="text-3xl font-semibold text-slate-900">Create account</h1>
            <p className="text-sm text-slate-600">
              Join Coinbase and start building your crypto portfolio.
            </p>
          </div>
          <form className="space-y-4" onSubmit={handleSubmit}>
            {error ? (
              <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
            ) : null}
            <div className="rounded-lg bg-blue-50 border border-blue-200 px-4 py-3">
              <p className="text-sm text-blue-800">
                <strong>ℹ️ Demo app</strong> – Do not use your real password. This is a learning project.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm text-slate-600">
                First name
                <input
                  type="text"
                  placeholder=""
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  required
                />
              </label>
              <label className="block text-sm text-slate-600">
                Last name
                <input
                  type="text"
                  placeholder=""
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500"
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  required
                />
              </label>
            </div>
            <label className="block text-sm text-slate-600">
              Email
              <input
                type="email"
                placeholder="you@example.com"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label className="block text-sm text-slate-600">
              Password
              <input
                type="password"
                placeholder="Create a strong password"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={6}
              />
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-500">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300" required />
              I agree to the Terms & Privacy policy.
            </label>
            <Button className="w-full" variant="primary" type="submit" disabled={pending}>
              {pending ? "Creating account…" : "Create account"}
            </Button>
          </form>
          <p className="text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link to="/login" className="text-[#0052ff]">
              Sign in
            </Link>
          </p>
        </div>
      </Container>
    </div>
  );
}

export default SignUp;
