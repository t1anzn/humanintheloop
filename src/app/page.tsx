import Link from "next/link";
import { Footer, Header } from "@/components/chrome";
import { Countdown } from "@/components/countdown";
import { DeliveryTracker } from "@/components/delivery-tracker";
import { Entrance, Item, Reveal } from "@/components/motion";
import { arc, audience, challenges, event, faqs, hosts, judging, prizes, rules, schedule, submissionSteps, track, type Challenge as ChallengeContent, type ScheduleItem } from "@/content/event";
import { config } from "@/lib/config";
import { formatDeadline } from "@/lib/format";

export default function Home() {
  const deadline = formatDeadline(config.deadline);
  return (
    <>
      <Header />
      <main>
        <Hero />
        <div className="mx-auto mt-20 max-w-6xl space-y-24 px-4 sm:mt-28 sm:space-y-32 sm:px-6">
          <Challenge />
          <Judging />
          <ScheduleSection />
          <Prizes />
          <WhoCanJoin />
          <Submitting deadline={deadline} />
          <People />
          <Faq />
        </div>
        <Closing />
      </main>
      <Footer />
    </>
  );
}

/** Mono label used across the page, matching the poster's wide-tracked captions. */
function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-mono text-[0.68rem] tracking-[0.3em] uppercase ${className}`}>{children}</p>;
}

/**
 * Editorial section: a thick rule, then the index and heavy title on the left and content on the right.
 * The left column sticks on wide screens so long sections keep their title in view.
 */
function Section({
  id,
  index,
  title,
  intro,
  action,
  children,
}: {
  id: string;
  index: string;
  title: string;
  intro?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t-2 border-fg/90 pt-6 sm:pt-8">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
          <Item>
            <Label className="text-lilac">{index}</Label>
          </Item>
          <Item>
            <h2 id={`${id}-title`} className="poster-title mt-4 text-[clamp(2.25rem,8vw,3.25rem)] lg:text-[clamp(2rem,3.1vw,2.75rem)]">
              {title}
            </h2>
          </Item>
          {intro && (
            <Item as="p" className="mt-5 max-w-sm leading-relaxed text-muted">
              {intro}
            </Item>
          )}
          {action && <Item className="mt-6">{action}</Item>}
        </Reveal>
        <div className="min-w-0 lg:col-span-8">{children}</div>
      </div>
    </section>
  );
}

/** A list of rows divided by hairlines; the page's replacement for grids of boxed cards. */
function Rows({ as = "ul", children }: { as?: "ul" | "ol" | "div"; children: React.ReactNode }) {
  return (
    <Reveal as={as} className="divide-y divide-line border-y border-line" stagger={0.05}>
      {children}
    </Reveal>
  );
}

function Hero() {
  return (
    <section className="px-3 pt-3 sm:px-6 sm:pt-6">
      {/* The poster, as a page: lilac panel, heavy black caps, mono labels, the ring. */}
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] bg-lilac text-ink">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-[22rem] -right-[18rem] size-[40rem] rounded-full border-[4.5rem] border-ink/[0.08] sm:-top-[20rem] sm:-right-[12rem] sm:size-[46rem] sm:border-[6rem]"
        />
        <Entrance className="relative px-6 pt-10 pb-8 sm:px-12 sm:pt-14 sm:pb-10">
          <Item className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[0.7rem] tracking-[0.3em] uppercase sm:text-xs">
              Hackathon · Live industry problems from Arc
            </p>
            <Countdown kickoff={event.dates.calendarStart} deadline={config.deadline.toISOString()} />
          </Item>
          <Item>
            <h1 className="poster-title mt-5 text-[clamp(2.9rem,11.5vw,8.25rem)]">
              <span className="block">CCI Human</span> <span className="block">in the loop</span>{" "}
              <span className="outline-text block font-[700] tracking-[-0.02em] [--stroke-width:clamp(1.5px,0.28vw,3px)]">
                {event.year}
              </span>
            </h1>
          </Item>

          <Item className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="rounded-md bg-ink px-2.5 py-1 font-mono text-sm font-medium text-lilac">{track.tag}</span>
            <span className="text-[clamp(1.1rem,2.4vw,1.6rem)] leading-tight font-semibold tracking-tight">
              {track.title}
            </span>
          </Item>

          <Item className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <p className="max-w-xl text-[0.95rem] leading-relaxed text-ink/80 italic sm:text-base">
              Arc is the world&rsquo;s first fully automated cricket tracking and simulation system. Learn, build and
              collaborate on real sports data, in a hackathon designed for curious minds of every background.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={event.registerUrl}
                className="btn bg-ink px-5 py-2.5 text-lilac hover:bg-ink-soft"
              >
                Register on Luma →
              </a>
              <a
                href="#challenge"
                className="btn border border-ink/70 px-5 py-2.5 text-ink hover:bg-ink/[0.07]"
              >
                See the challenges
              </a>
            </div>
          </Item>

          <Item className="mt-8 sm:mt-6">
            <DeliveryTracker className="h-24 sm:h-32" />
          </Item>

          <Item className="grid gap-8 border-t-2 border-ink pt-6 sm:grid-cols-2 sm:gap-12">
            <div>
              <p className="font-mono text-[0.65rem] tracking-[0.3em] uppercase">Date</p>
              <p className="poster-title mt-2 text-[clamp(1.9rem,4.2vw,3rem)] leading-none whitespace-nowrap">
                {event.dates.label}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-ink px-3.5 py-1.5 text-sm font-medium text-lilac">Food</span>
                <span className="rounded-full bg-ink px-3.5 py-1.5 text-sm font-medium text-lilac">Prizes</span>
              </div>
            </div>
            <div>
              <p className="font-mono text-[0.65rem] tracking-[0.3em] uppercase">Location</p>
              <p className="mt-2 leading-snug font-semibold">
                {event.venue.name}
                <span className="block font-normal">{event.venue.address}</span>
                <span className="mt-1 block font-normal">{schedule.map((d) => `${d.day}: ${d.room}`).join(" · ")}</span>
              </p>
              <p className="mt-5 inline-block rounded-[1.1rem] border border-ink/70 px-3.5 py-1.5 text-sm leading-snug">
                Event organisation: <span className="font-semibold">{event.organiser}</span>
              </p>
            </div>
          </Item>
        </Entrance>
      </div>
    </section>
  );
}

function ChallengeCard({ number, challenge }: { number: number; challenge: ChallengeContent }) {
  return (
    <Item className="overflow-hidden rounded-[1.5rem] border-2 border-lilac bg-surface">
      <div className="bg-lilac px-7 py-5 text-ink sm:px-10 sm:py-6">
        <p className="poster-title text-[clamp(2.1rem,6vw,3.5rem)]">Challenge {number}</p>
      </div>
      <div className="p-7 sm:p-10">
        <h3 className="max-w-xl text-[clamp(1.4rem,3vw,2rem)] leading-[1.1] font-semibold tracking-tight text-balance">
          {challenge.title}
        </h3>
        <p className="mt-5 max-w-xl leading-relaxed text-muted">{challenge.problem}</p>
        <Label className="mt-8 text-muted">Your task</Label>
        <p className="mt-3 max-w-xl leading-relaxed">{challenge.task}</p>
        {challenge.points && (
          <ul className="mt-6 max-w-xl list-disc space-y-2 pl-5 leading-relaxed text-muted marker:text-lilac">
            {challenge.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
        {challenge.links && (
          <div className="mt-7 flex flex-wrap gap-2.5">
            {challenge.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener" className="btn btn-secondary px-4 py-2 text-sm">
                {l.label} ↗
              </a>
            ))}
          </div>
        )}
      </div>
    </Item>
  );
}

function Challenge() {
  return (
    <Section
      id="challenge"
      index="01 · Challenges"
      title="The challenges"
      intro={
        challenges.length
          ? "Two challenges from Arc under one theme. Both are judged on the same criteria."
          : "Two challenges from Arc under one theme. Both are revealed, with the data, at kickoff on Day 1, and both are judged on the same criteria."
      }
    >
      <Reveal className="space-y-10">
        <Item className="relative overflow-hidden rounded-[1.5rem] bg-lilac p-7 text-ink sm:p-10">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -bottom-32 size-72 rounded-full border-[2.5rem] border-ink/[0.08]"
          />
          <div className="relative">
            <span className="rounded-md bg-ink px-2.5 py-1 font-mono text-sm text-lilac">{track.tag}</span>
            <h3 className="mt-6 max-w-xl text-[clamp(1.6rem,3.4vw,2.4rem)] leading-[1.08] font-semibold tracking-tight">
              {track.title}
            </h3>
            <p className="mt-5 max-w-xl leading-relaxed text-ink/80">{track.summary}</p>
            <p className="mt-3 max-w-xl leading-relaxed text-ink/80">{track.detail}</p>
          </div>
        </Item>

        {challenges.map((c, i) => (
          <ChallengeCard key={c.title} number={i + 1} challenge={c} />
        ))}

        <Item className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <Label className="text-muted">About Arc</Label>
            <p className="mt-4 text-lg leading-relaxed">{arc.blurb}</p>
            <a href={arc.url} className="mt-4 inline-block text-sm text-lilac underline-offset-4 hover:underline">
              Visit arcsim.io →
            </a>
          </div>
          <div>
            <Label className="text-muted">The data</Label>
            <p className="mt-4 text-lg leading-relaxed text-muted">{arc.ball}</p>
          </div>
        </Item>

        <Item as="div" className="grid grid-cols-2 border-y border-line">
          {[
            { value: "2", unit: "Days to build, judged by Arc" },
            { value: "1-5", unit: "People per team, solo welcome" },
          ].map((s, i) => (
            <div key={s.unit} className={`py-6 ${i > 0 ? "border-l border-line pl-4 sm:pl-6" : "pr-4 sm:pr-6"}`}>
              <p className="poster-title text-[clamp(2rem,5vw,3.25rem)] text-lilac">{s.value}</p>
              <p className="mt-3 text-sm leading-snug text-muted">{s.unit}</p>
            </div>
          ))}
        </Item>
      </Reveal>
    </Section>
  );
}

function Judging() {
  return (
    <Section id="judging" index="02 · Judging" title="How it's judged" intro={judging.intro} action={<DayPlanLink page={2}>Criteria (PDF)</DayPlanLink>}>
      <Rows as="ol">
        {judging.criteria.map((c, i) => (
          <Item
            as="li"
            key={c.title}
            className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-baseline sm:gap-8"
          >
            <span className="poster-title text-[2.75rem] text-lilac sm:text-[clamp(2.5rem,6vw,3.75rem)]">{String(i + 1).padStart(2, "0")}</span>
            <span>
              <span className="block text-xl font-semibold tracking-tight sm:text-2xl">{c.title}</span>
              <span className="mt-2 block max-w-xl leading-relaxed text-muted">{c.detail}</span>
            </span>
          </Item>
        ))}
      </Rows>
      <Reveal as="ul" className="mt-6 space-y-1.5 text-sm text-muted">
        {judging.notes.map((n) => (
          <Item as="li" key={n}>
            {n}
          </Item>
        ))}
      </Reveal>
    </Section>
  );
}

/** Opens the printable day plan: page 1 is the schedule, page 2 the judging criteria. */
function DayPlanLink({ page = 1, children = "Day plan (PDF)" }: { page?: 1 | 2; children?: React.ReactNode }) {
  return (
    <a href={`${event.dayPlanUrl}#page=${page}`} target="_blank" rel="noopener" className="btn btn-secondary px-4 py-2 text-sm">
      {children} ↗
    </a>
  );
}

const roomsSentence = `${schedule.map((d) => `${d.day} is in ${d.room}`).join(" and ")}.`;

/** Ends each row at the next later start time, except instants like a deadline. */
function withEnds(items: ScheduleItem[]) {
  return items.map((it, i) => ({
    ...it,
    end: it.moment ? undefined : items.slice(i + 1).find((next) => next.time > it.time)?.time,
  }));
}

function ScheduleSection() {
  return (
    <Section
      id="schedule"
      index="03 · Schedule"
      title="Schedule"
      intro={`${event.dates.long}, ${event.dates.hours}. ${roomsSentence}`}
      action={<DayPlanLink />}
    >
      <div className="space-y-12">
        {schedule.map((d) => (
          <div key={d.day}>
            <div className="mb-4 flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <h3 className="poster-title text-2xl whitespace-nowrap sm:text-3xl">{d.day}</h3>
              <Label className="text-muted sm:text-right">
                {d.date} · <span className="text-lilac">{d.room}</span>
              </Label>
            </div>
            <Rows as="ol">
              {withEnds(d.items).map((it) => (
                <Item as="li" key={`${it.time} ${it.title}`} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 py-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
                  <span className="pt-0.5 font-mono text-sm whitespace-nowrap text-lilac">
                    {it.end ? `${it.time} - ${it.end}` : it.time}
                  </span>
                  <span>
                    <span className={`block ${it.highlight ? "font-semibold text-lilac" : "font-medium"}`}>{it.title}</span>
                    {it.note && <span className="mt-0.5 block text-sm text-muted">{it.note}</span>}
                  </span>
                </Item>
              ))}
            </Rows>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Prizes() {
  return (
    <Section
      id="prizes"
      index="04 · Prizes"
      title="Prizes"
      intro="For the top three teams, revealed at the awards ceremony at 17:00 on Day 2. Each winning team presents its project as it collects its award."
    >
      <Rows as="ol">
        {prizes.map((p, i) => (
          <Item
            as="li"
            key={p.place}
            className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-baseline sm:gap-8"
          >
            <span
              className={`poster-title text-[3.25rem] sm:text-[clamp(2.75rem,7vw,4.5rem)] ${
                i === 0 ? "text-lilac" : "outline-text [--stroke-color:var(--color-lilac)] [--stroke-width:1.5px]"
              }`}
            >
              {p.place}
            </span>
            <span>
              <span className="block text-xl font-semibold tracking-tight sm:text-2xl">{p.title}</span>
              <span className="mt-2 block max-w-lg leading-relaxed text-muted">{p.detail}</span>
            </span>
          </Item>
        ))}
      </Rows>
    </Section>
  );
}

function WhoCanJoin() {
  return (
    <Section id="who" index="05 · Eligibility" title="Who can join">
      <Reveal className="space-y-10">
        <Item as="p" className="max-w-2xl text-xl leading-relaxed sm:text-2xl sm:leading-snug">
          {audience.intro}
        </Item>
        <Item>
          <Label className="text-muted">Skills that help</Label>
          <ul className="mt-4 flex flex-wrap gap-2">
            {audience.skills.map((s) => (
              <li key={s} className="rounded-full border border-line-strong px-3.5 py-1.5 text-sm">
                {s}
              </li>
            ))}
          </ul>
        </Item>
        <Item>
          <dl className="grid border-t border-line sm:grid-cols-2">
            {rules.map((r, i) => (
              <div
                key={r.title}
                className={`border-b border-line py-5 ${i % 2 === 1 ? "sm:border-l sm:pl-6" : "sm:pr-6"}`}
              >
                <dt className="font-semibold">{r.title}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-muted">{r.detail}</dd>
              </div>
            ))}
          </dl>
        </Item>
      </Reveal>
    </Section>
  );
}

function Submitting({ deadline }: { deadline: string }) {
  return (
    <Section
      id="submit"
      index="06 · Submitting"
      title="How to submit"
      intro="Submit through this site. You can resubmit as often as you like before the deadline."
    >
      <Rows as="ol">
        {submissionSteps.map((s, i) => (
          <Item
            as="li"
            key={s.title}
            className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-4 py-6 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-6"
          >
            <span className="poster-title outline-text text-[2.5rem] [--stroke-color:var(--color-lilac)] [--stroke-width:1.25px] sm:text-5xl">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span>
              <span className="block text-lg font-semibold tracking-tight">{s.title}</span>
              <span className="mt-1.5 block max-w-xl leading-relaxed text-muted">{s.detail}</span>
            </span>
          </Item>
        ))}
      </Rows>
      <Reveal className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Item>
          <Label className="text-muted">Deadline</Label>
          <p className="mt-2 text-lg font-semibold">{deadline}</p>
        </Item>
        <Item>
          <Link href="/submit" className="btn btn-primary px-5 py-2.5">
            Go to the submission form →
          </Link>
        </Item>
      </Reveal>
    </Section>
  );
}

function People() {
  return (
    <Section id="people" index="07 · People and place" title="Hosts and venue">
      <Rows as="div">
        <Item className="grid gap-2 py-6 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
          <Label className="pt-1 text-muted">Hosts</Label>
          <div>
            <p className="text-lg leading-relaxed">{hosts.join(", ")}</p>
            <p className="mt-1 text-sm text-muted">{event.organiser}</p>
          </div>
        </Item>
        <Item className="grid gap-2 py-6 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
          <Label className="pt-1 text-muted">Partner</Label>
          <div>
            <p className="text-lg">Arc</p>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
              Arc presents the challenges at kickoff on Day 1, and Arc&rsquo;s judges review every submission on Day 2.
            </p>
            <a href={arc.url} className="mt-3 inline-block text-sm text-lilac underline-offset-4 hover:underline">
              arcsim.io →
            </a>
          </div>
        </Item>
        <Item className="grid gap-2 py-6 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
          <Label className="pt-1 text-muted">Venue</Label>
          <div>
            <p className="text-lg">{event.venue.name}</p>
            <p className="mt-1 text-sm text-muted">{event.venue.address}</p>
            <ul className="mt-1 text-sm text-muted">
              {schedule.map((d) => (
                <li key={d.day}>
                  {d.day} ({d.date}): <span className="text-fg">{d.room}</span>
                </li>
              ))}
            </ul>
            <a href={event.venue.mapUrl} className="mt-3 inline-block text-sm text-lilac underline-offset-4 hover:underline">
              Open in Maps →
            </a>
          </div>
        </Item>
      </Rows>
    </Section>
  );
}

function Faq() {
  return (
    <Section id="faq" index="08 · FAQ" title="Questions">
      <Rows as="div">
        {faqs.map((f) => (
          <Item key={f.q}>
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden
                  className="flex size-7 shrink-0 items-center justify-center rounded-full border border-line-strong text-muted transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="max-w-2xl pb-6 leading-relaxed text-muted">{f.a}</p>
            </details>
          </Item>
        ))}
      </Rows>
    </Section>
  );
}

/** Bookend to the hero: the poster's lilac, the date, and the one action that matters. */
function Closing() {
  return (
    <section className="px-3 pt-24 pb-3 sm:px-6 sm:pt-32 sm:pb-6">
      <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] bg-lilac px-6 py-12 text-ink sm:px-12 sm:py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-[20rem] -left-[14rem] size-[36rem] rounded-full border-[4.5rem] border-ink/[0.08]"
        />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <Item>
            <Label>{event.venue.name} · London</Label>
            <p className="poster-title mt-5 text-[clamp(2.75rem,8vw,6rem)]">{event.dates.label}</p>
            <p className="mt-5 max-w-lg leading-relaxed text-ink/80">
              Places are limited and registration is subject to approval. Every team member registers separately.
            </p>
          </Item>
          <Item className="flex flex-wrap gap-2.5">
            <a href={event.registerUrl} className="btn bg-ink px-5 py-2.5 text-lilac hover:bg-ink-soft">
              Register on Luma →
            </a>
            <Link href="/submit" className="btn border border-ink/70 px-5 py-2.5 text-ink hover:bg-ink/[0.07]">
              Submit a project
            </Link>
          </Item>
        </div>
      </Reveal>
    </section>
  );
}
