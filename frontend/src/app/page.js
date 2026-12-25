import Link from "next/link";

const PROJECT_NAME = "TaskFlow";

const features = [
  { title: "Organize employees", text: "Add your team members and keep their details in one list." },
  { title: "Assign tasks", text: "Give each task to an employee so everyone knows their work." },
  { title: "Track progress", text: "See which tasks are pending, in progress or completed." },
];

const button =
  "rounded-lg px-6 py-3 text-center font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <span className="text-lg font-bold">{PROJECT_NAME}</span>
        <Link href="/login" className="font-semibold text-indigo-700 hover:underline">
          Login
        </Link>
      </header>

      <main>
        <section className="mx-auto max-w-3xl px-5 py-16 text-center lg:py-24">
          <div>
            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Manage Your Team &amp; Tasks in One Place
            </h1>
            <p className="mx-auto mt-5 max-w-md text-lg text-slate-600">
              A simple platform to organize employees, assign tasks and track team progress.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/register" className={`${button} bg-indigo-600 text-white hover:bg-indigo-700`}>
                Register Your Business
              </Link>
              <Link href="/login" className={`${button} border border-slate-300 hover:bg-slate-100`}>
                Login to Your Account
              </Link>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-6xl px-5 py-14">
            <h2 className="text-2xl font-bold">How task management works</h2>
            <div className="mt-8 grid gap-8 md:grid-cols-3">
              {features.map((feature) => (
                <div key={feature.title}>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-slate-600">{feature.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}