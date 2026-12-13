import { Link } from "react-router-dom";

function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-white text-slate-900">
      <header className="mx-auto flex min-h-20 max-w-6xl items-center justify-between gap-5 px-5">
        <Link className="flex items-center gap-2.5 text-lg font-extrabold text-slate-900 no-underline" to="/">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-xl text-white" aria-hidden="true">$</span>
          Expense Manager
        </Link>
        <nav className="flex items-center gap-2.5" aria-label="Account">
          <Link className="rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-700 no-underline transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" to="/login">Log in</Link>
          <Link className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white no-underline transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2" to="/register">Get started</Link>
        </nav>
      </header>

      <div className="mx-auto max-w-6xl px-5 pb-14 pt-9 sm:pt-14">
        <section className="grid items-center gap-12 py-8 md:grid-cols-[1.3fr_0.7fr] md:gap-16 md:py-12">
          <div className="max-w-2xl">
            <p className="mb-4 text-xs font-extrabold uppercase tracking-[0.12em] text-indigo-600">A clearer view of your money</p>
            <h1 className="mb-5 text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-7xl">
              Make every expense make sense.
            </h1>
            <p className="mb-7 max-w-xl text-lg leading-relaxed text-slate-600">
              Keep your spending organized, understand where your money goes,
              and make confident decisions with one simple dashboard.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link className="rounded-lg bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white no-underline shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2" to="/register">Create your account</Link>
              <Link className="rounded-lg border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 no-underline transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2" to="/login">Sign in</Link>
            </div>
          </div>

          <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8" aria-label="Expense manager features">
            <p className="mb-1.5 text-sm font-semibold text-slate-500">Your spending, at a glance</p>
            <h2 className="mb-6 text-3xl font-extrabold tracking-tight text-slate-950">Stay in control</h2>
            <ul className="grid gap-3">
              <li className="flex justify-between gap-3 border-t border-slate-100 py-3 text-sm text-slate-700"><span>Categories</span><strong className="text-indigo-700">Organized</strong></li>
              <li className="flex justify-between gap-3 border-t border-slate-100 py-3 text-sm text-slate-700"><span>Expenses</span><strong className="text-indigo-700">Tracked</strong></li>
              <li className="flex justify-between gap-3 border-t border-slate-100 py-3 text-sm text-slate-700"><span>Insights</span><strong className="text-indigo-700">Easy to read</strong></li>
            </ul>
          </aside>
        </section>

        <section className="pt-8" aria-labelledby="home-features-heading">
          <h2 id="home-features-heading" className="mb-6 text-2xl font-bold tracking-tight text-slate-950">
            Everything you need to stay on top of spending
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            <article className="rounded-xl border border-slate-200 bg-white/80 p-6">
              <span className="mb-4 block text-2xl text-indigo-600" aria-hidden="true">▦</span>
              <h3 className="mb-2 text-base font-bold text-slate-900">Organize your expenses</h3>
              <p className="text-sm leading-relaxed text-slate-600">Group spending into categories that make sense for you.</p>
            </article>
            <article className="rounded-xl border border-slate-200 bg-white/80 p-6">
              <span className="mb-4 block text-2xl text-indigo-600" aria-hidden="true">↗</span>
              <h3 className="mb-2 text-base font-bold text-slate-900">See the bigger picture</h3>
              <p className="text-sm leading-relaxed text-slate-600">Use clear summaries and charts to understand your habits.</p>
            </article>
            <article className="rounded-xl border border-slate-200 bg-white/80 p-6">
              <span className="mb-4 block text-2xl text-indigo-600" aria-hidden="true">✓</span>
              <h3 className="mb-2 text-base font-bold text-slate-900">Keep things simple</h3>
              <p className="text-sm leading-relaxed text-slate-600">Add and review your expenses from one straightforward dashboard.</p>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Home;
