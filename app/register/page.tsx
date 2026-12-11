import Link from "next/link";
import { signUp } from "@/app/auth-actions";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const params = await searchParams;
  return <main className="auth-shell">
    <header className="masthead"><Link href="/" className="wordmark"><span className="wordmark-symbol">A</span><span className="wordmark-type">AURELIA <i>ESTATES</i></span></Link><Link href="/#collection" className="masthead-cta">Explore properties ↗</Link></header>
    <section className="auth-panel"><div className="overline"><span/> BEGIN YOUR PROPERTY JOURNEY</div><h1>Create an<br/><em>account.</em></h1><p className="auth-lead">Save properties and keep track of your enquiries.</p>
      {params.error && <p className="form-alert form-error">{params.error}</p>}
      <form action={signUp} className="auth-form"><input type="hidden" name="next" value={params.next || "/account"}/><label htmlFor="full_name">Full name</label><input id="full_name" name="full_name" autoComplete="name" minLength={2} required/><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" required/><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required/><small>Use at least 8 characters.</small><button type="submit">Create account <span>↗</span></button></form>
      <p className="auth-switch">Already registered? <Link href="/login">Sign in</Link></p>
    </section><footer className="auth-footer">© {new Date().getFullYear()} Aurelia Estates · Working brand identity</footer>
  </main>;
}
