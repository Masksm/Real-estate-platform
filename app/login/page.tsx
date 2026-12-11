import Link from "next/link";
import { signIn } from "@/app/auth-actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string; next?: string }> }) {
  const params = await searchParams;
  return <main className="auth-shell">
    <header className="masthead"><Link href="/" className="wordmark"><span className="wordmark-symbol">A</span><span className="wordmark-type">AURELIA <i>ESTATES</i></span></Link><Link href="/#collection" className="masthead-cta">Explore properties ↗</Link></header>
    <section className="auth-panel"><div className="overline"><span/> YOUR AURELIA ACCOUNT</div><h1>Welcome<br/><em>back.</em></h1><p className="auth-lead">Sign in to keep your property journey in one place.</p>
      {params.error && <p className="form-alert form-error">{params.error}</p>}
      {params.notice && <p className="form-alert form-success">{params.notice}</p>}
      <form action={signIn} className="auth-form"><input type="hidden" name="next" value={params.next || "/account"}/><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" required/><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required/><button type="submit">Sign in <span>↗</span></button></form>
      <p className="auth-switch">New to Aurelia? <Link href="/register">Create an account</Link></p>
    </section><footer className="auth-footer">© {new Date().getFullYear()} Aurelia Estates · Working brand identity</footer>
  </main>;
}
