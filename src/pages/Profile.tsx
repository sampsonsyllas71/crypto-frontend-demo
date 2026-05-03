import { useEffect } from "react";
import { Link } from "react-router-dom";
import Container from "../components/common/Container";
import Button from "../components/common/Button";
import { useAuth } from "../context/AuthContext";

function Profile() {
  const { user, logout, refreshUser } = useAuth();

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  return (
    <div className="pb-20">
      <Container className="max-w-lg space-y-8 py-10">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold text-slate-900">Your profile</h1>
          <p className="text-sm text-slate-600">
            Account details from your authenticated session.
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-8 space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Name
            </p>
            <p className="mt-1 text-base text-slate-900">{user?.name}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Email
            </p>
            <p className="mt-1 text-base text-slate-900">{user?.email}</p>
          </div>
          <div className="flex flex-wrap gap-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => logout()}>
              Sign out
            </Button>
            <Button as={Link} to="/" variant="ghost">
              Back to home
            </Button>
          </div>
        </div>
      </Container>
    </div>
  );
}

export default Profile;
