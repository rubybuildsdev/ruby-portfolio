import { coreTechnologies, portfolioConfig } from '../data/portfolioData';

const projects = [...portfolioConfig.projects].sort(
  (a, b) => Number(Boolean(b.demoUrl)) - Number(Boolean(a.demoUrl))
);
const deployedCount = portfolioConfig.projects.filter((p) => p.demoUrl).length;
const categories = [
  { label: 'All', count: portfolioConfig.projects.length },
  { label: 'Web', count: portfolioConfig.projects.filter((p) => p.group === 'web').length },
  { label: 'Android', count: portfolioConfig.projects.filter((p) => p.group === 'android').length },
  { label: 'Design', count: portfolioConfig.projects.filter((p) => p.group === 'design').length },
];

export function SwarmPage() {
  return (
    <div className="min-h-screen w-full bg-white font-sans text-[#00145C]">
      <header className="flex items-center justify-between bg-[#00145C] px-8 py-4">
        <span className="text-2xl font-black tracking-wide text-[#CCFF00]">RUBY</span>
        <nav className="flex gap-8 text-sm font-black uppercase tracking-wider text-white">
          <span>Projects</span>
          <span>Playground</span>
          <span>Journey</span>
          <span>Contact</span>
        </nav>
      </header>

      <section className="bg-[#0038FF] px-8 pb-14 pt-10">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto w-fit border-2 border-white bg-[#00145C] px-5 py-3 shadow-[6px_6px_0_#CCFF00]">
            <span className="font-mono text-sm font-black text-[#CCFF00]">&gt; </span>
            <span className="font-mono text-sm font-bold text-white">
              playing with small web tools as I learn
            </span>
          </div>
          <h1 className="mt-6 text-center text-[150px] font-black leading-none tracking-wide text-white">
            RUBY
          </h1>
          <div className="mt-4 grid grid-cols-3 items-end gap-8">
            <div className="pb-10">
              <p className="text-2xl font-black leading-snug text-white">
                I&rsquo;m Ruby, from Indonesia.
              </p>
              <p className="mt-2 text-lg leading-relaxed text-white">
                I learn best by shipping — Ngocehin, CubeSolver 3D, Pink Outdoor.
              </p>
            </div>
            <div className="relative mx-auto w-[340px]">
              <img
                src="/images/profile/avatar-cartoon-v2.webp"
                alt="Ruby"
                className="block w-full"
              />
              <img
                src="/images/profile/pupil-left.webp"
                alt=""
                className="absolute"
                style={{ left: '48.1%', top: '29.8%', width: '5.4%' }}
              />
              <img
                src="/images/profile/pupil-right.webp"
                alt=""
                className="absolute"
                style={{ left: '65.6%', top: '29.7%', width: '4.9%' }}
              />
            </div>
            <div className="flex flex-col gap-4 pb-10">
              <div className="flex items-center gap-3 border-[3px] border-[#00145C] bg-white px-5 py-3 shadow-[6px_6px_0_#00145C]">
                <span className="text-4xl font-black leading-none">{deployedCount}</span>
                <span className="font-mono text-sm font-black uppercase tracking-wide">Deployed</span>
              </div>
              <div className="flex items-center gap-3 border-[3px] border-[#00145C] bg-white px-5 py-3 shadow-[6px_6px_0_#00145C]">
                <span className="text-4xl font-black leading-none">
                  {portfolioConfig.projects.length}
                </span>
                <span className="font-mono text-sm font-black uppercase tracking-wide">Projects</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#00145C] px-8 py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-3">
          {coreTechnologies.map((tech) => (
            <span
              key={tech.name}
              className="border-2 border-white px-4 py-2 text-sm font-black uppercase tracking-wider text-white"
            >
              {tech.name}
            </span>
          ))}
        </div>
      </section>

      <section className="bg-white px-8 py-16">
        <div className="mx-auto max-w-6xl">
          <span className="inline-block border-2 border-[#00145C] bg-[#CCFF00] px-3 py-1 text-xs font-black uppercase tracking-wider shadow-[3px_3px_0_#00145C]">
            Projects &amp; Explorations
          </span>
          <h2 className="mt-4 text-5xl font-black uppercase tracking-tight">Featured Projects</h2>
          <div className="mt-8 grid grid-cols-4 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.label}
                className="border-[3px] border-[#00145C] bg-[#00145C] px-5 py-4 text-white shadow-[5px_5px_0_#0038FF]"
              >
                <span className="text-lg font-black uppercase">{cat.label}</span>
                <span className="float-right text-lg font-black text-[#CCFF00]">{cat.count}</span>
              </div>
            ))}
          </div>
          <div className="mt-10 grid grid-cols-3 gap-6">
            {projects.map((project) => (
              <article
                key={project.id}
                className="border-[3px] border-[#00145C] bg-[#F8F9FA] shadow-[6px_6px_0_#00145C]"
              >
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.title}
                    className="block aspect-[16/10] w-full border-b-[3px] border-[#00145C] object-cover"
                  />
                ) : null}
                <div className="p-5">
                  {project.badge ? (
                    <span className="inline-block bg-[#CCFF00] px-2 py-0.5 text-[11px] font-black uppercase tracking-wider">
                      {project.badge}
                    </span>
                  ) : null}
                  <p className="mt-2 font-mono text-xs font-black uppercase tracking-wider text-[#0038FF]">
                    {project.category}
                  </p>
                  <h3 className="mt-1 text-2xl font-black">{project.title}</h3>
                  <p className="mt-1 text-sm font-semibold leading-relaxed">{project.tagline}</p>
                  <p className="mt-3 font-mono text-xs font-bold uppercase tracking-wide">
                    {project.tags.join(' · ')}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#0038FF] px-8 py-16">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-black uppercase tracking-wider text-[#CCFF00]">
            Interactive Console
          </p>
          <h2 className="mt-2 text-4xl font-black uppercase tracking-tight text-white">
            Live Dev Playground
          </h2>
          <p className="mt-2 text-base font-medium text-white">
            A small interactive console. Run a command, or tap a chip.
          </p>
          <div className="mx-auto mt-8 max-w-3xl border-[3px] border-[#00145C] bg-[#00145C] shadow-[8px_8px_0_#CCFF00]">
            <div className="border-b-2 border-white px-5 py-3">
              <span className="font-mono text-sm font-bold text-white">ruby@terminal:~$</span>
            </div>
            <div className="px-5 py-5 font-mono text-base leading-loose">
              <p className="text-[#CCFF00]">$ whoami</p>
              <p className="text-white">Ruby — learning in public, shipping small web tools.</p>
              <p className="text-[#CCFF00]">$ projects</p>
              <p className="text-white">9 projects · 5 deployed · still building.</p>
              <p className="text-[#CCFF00]">$ run test</p>
              <p className="text-white">All checks green. Ship it.</p>
            </div>
            <div className="flex gap-3 px-5 pb-5">
              {['help', 'projects', 'run test', 'joke'].map((chip) => (
                <span
                  key={chip}
                  className="border-2 border-white px-3 py-1 font-mono text-sm font-bold text-white"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-8 py-16">
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <span className="inline-block bg-[#0038FF] px-4 py-1.5 text-xs font-black uppercase tracking-wider text-white">
              Learning Timeline
            </span>
            <h2 className="mt-4 text-5xl font-black uppercase tracking-tight">My Journey So Far</h2>
            <p className="mt-3 text-base font-semibold">
              I build small things daily, break them, and figure out why.
            </p>
          </div>
          <div className="mt-10 flex flex-col gap-6">
            {portfolioConfig.journey.map((step, idx) => (
              <article
                key={step.title}
                className="border-2 border-[#00145C] bg-[#F8F9FA] p-6 shadow-[6px_6px_0_#0038FF]"
              >
                <p className="text-xs font-black uppercase tracking-wider text-[#0038FF]">
                  {step.period} · Stage 0{idx + 1}
                </p>
                <h3 className="mt-1 text-xl font-black">{step.title}</h3>
                <p className="mt-1 text-sm font-medium leading-relaxed">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-[#0038FF] px-8 py-16 text-center">
        <h2 className="text-4xl font-black uppercase tracking-tight text-white">
          Learning in public
        </h2>
        <p className="mt-3 text-base font-semibold text-white">
          Open to feedback and small collaborations
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <span className="bg-white px-6 py-3 text-base font-black text-black">GitHub Profile</span>
          <span className="border-2 border-white px-6 py-3 text-base font-black text-white">
            Send Email
          </span>
          <span className="border-2 border-white px-6 py-3 text-base font-black text-white">
            Copy Email
          </span>
        </div>
        <p className="mt-12 text-sm font-semibold text-white">
          Crafted with plenty of coffee by RUBY
        </p>
      </footer>
    </div>
  );
}
