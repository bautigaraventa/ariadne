/**
 * Scene: Impact finale — stacked waits vs parallel waits, and hours recovered.
 * Same new hire, same requests (dataset). Hours are the headline; dollars only
 * as a labelled example at $60/h. Every figure comes from PITCH.
 */
import { CvsLogo } from '../../components/CvsLogo';
import { BRAND } from '../../config/brand';
import { NEW_HIRE, PILOT, PITCH, PITCH_SOURCES, REQUESTS, TODAY_STAGES } from '../../data/dataset';
import { ariadneTimeline, todayTimeline } from '../../data/selectors';
import { initialState, setExtra, showView } from '../../engine/helpers';
import type { Scene, SceneViewProps } from '../../engine/types';
import { Labyrinth } from './Labyrinth';
import './impact.css';

const agent = BRAND.agentName;
const firstName = NEW_HIRE.name.split(' ')[0];
const today = todayTimeline();
const withAgent = ariadneTimeline();
const todayTotal = Math.max(...today.map((b) => b.end));
const agentTotal = Math.max(...withAgent.map((b) => b.end));
/** Bars visible after each "today" stage step (cumulative). */
const shownAfterStage = TODAY_STAGES.map((_, i) => TODAY_STAGES.slice(0, i + 1).reduce((n, s) => n + s.requestIds.length, 0));

function View({ state }: SceneViewProps) {
  if (state.view === 'pilot') return <Pilot />;
  const todayShown = (state.extra.todayShown as number | undefined) ?? 0;
  const agentStage = (state.extra.agentStage as number | undefined) ?? 0;
  const numbers = (state.extra.numbers as number | undefined) ?? 0;
  return (
    <div className="impact">
      <header className="impact-head">
        <h1>
          Same new hire. Same {REQUESTS.length} requests.
        </h1>
        <p>
          {firstName}, {NEW_HIRE.title}, {NEW_HIRE.team}
        </p>
      </header>
      <div className="impact-body">
        <div className="impact-timelines">
          <section className="impact-panel is-today">
            <h2>
              Today <span>needs discovered one at a time</span>
            </h2>
            <Labyrinth
              kind="today"
              bars={today}
              shown={todayShown}
              thread={todayShown === today.length}
              finishLabel={`Productive after ~${todayTotal} business days`}
            />
          </section>
          <section className="impact-panel is-agent">
            <h2>
              With {agent} <span>everything requested on Day 1</span>
            </h2>
            <Labyrinth
              kind="ariadne"
              bars={withAgent}
              shown={agentStage >= 1 ? withAgent.length : 0}
              thread={agentStage >= 2}
              finishLabel={`Fully set up · Day ${agentTotal}`}
            />
          </section>
        </div>
        <aside className="impact-numbers" data-testid="numbers">
          {numbers >= 1 && (
            <div className="impact-tile" data-testid="figure-days">
              <span>Blocked days per new hire</span>
              <strong>
                {PITCH.blockedDaysToday} <em>→</em> {PITCH.blockedDaysWithAriadne}
              </strong>
            </div>
          )}
          {numbers >= 2 && (
            <div className="impact-tile" data-testid="figure-group">
              <span>Hours recovered per {PITCH.groupSize} new hires</span>
              <strong>{PITCH.hoursRecovered} h</strong>
              <small>Example at {PITCH.exampleRate}: {PITCH.valueRecovered}</small>
            </div>
          )}
          {numbers >= 3 && (
            <div className="impact-tile is-scale" data-testid="figure-scale">
              <span>At CVS scale: 1,000 new hires a year</span>
              <strong>≈ {PITCH.cvsWide1000Hours} h / year</strong>
              <b>≈ the yearly work of {PITCH.ftePeopleAt1000} full-time people</b>
              <small>Example at {PITCH.exampleRate}: ≈ {PITCH.cvsWide1000Value}</small>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Pilot() {
  return (
    <div className="pilot" data-testid="pilot">
      <CvsLogo height={52} />
      <div className="pilot-tag">Next step</div>
      <h1>A {PILOT.days}-day pilot</h1>
      <p>{PILOT.scope}.</p>
      <p className="pilot-users">With {PILOT.users}.</p>
      <h2>Success criteria</h2>
      <ol className="pilot-criteria">
        {PILOT.successCriteria.map((c) => (
          <li key={c} data-testid="pilot-criterion">
            {c}
          </li>
        ))}
      </ol>
      <p className="pilot-close">From day one to productive, without the labyrinth.</p>
    </div>
  );
}

const scene: Scene = {
  id: 'impact-finale',
  title: 'Impact finale — stacked waits vs parallel waits',
  order: 50,
  theme: 'cvs',
  showDayIndicator: false,
  initialState: initialState(3, { view: 'timeline', extra: { todayShown: 0, agentStage: 0, numbers: 0 } }),
  steps: [
    {
      id: 'intro',
      label: 'Same new hire, same requests, two ways',
      notes: {
        talkingPoint: `Let's put ${firstName}'s ${REQUESTS.length} requests on a timeline, twice. Approvals are not the main problem: discovering needs one at a time is.`,
        figure: `Source: ${PITCH_SOURCES.blockedDays}.`,
      },
    },
    ...TODAY_STAGES.map((stage, i) => ({
      id: `today-${stage.id}`,
      label: `Today: ${stage.label.toLowerCase()}`,
      notes: {
        talkingPoint:
          i === 0
            ? `Today: once the VM works, she finds out she needs ${stage.label.toLowerCase()}. Each one is requested only after the previous one is solved, plus the time spent finding out who to ask.`
            : i === TODAY_STAGES.length - 1
              ? `Then ${stage.label.toLowerCase()}. The waits stack up: about ${todayTotal} business days before she is productive, the middle of the 5–10 we observed.`
              : `Then ${stage.label.toLowerCase()}, one wait after another.`,
        figure: i === TODAY_STAGES.length - 1 ? `Source: ${PITCH_SOURCES.midpoint}.` : undefined,
      },
      apply: setExtra({ todayShown: shownAfterStage[i] }),
    })),
    {
      id: 'agent-parallel',
      label: `With ${agent}: everything on Day 1`,
      notes: {
        talkingPoint: `With ${agent}, the same requests all go in on Day 1, the exact dates you saw in Teams. The waits run at the same time.`,
      },
      apply: setExtra({ agentStage: 1 }),
    },
    {
      id: 'agent-thread',
      label: 'The thread goes straight',
      notes: {
        talkingPoint: `${firstName} is fully set up on Day ${agentTotal}, including the request that got stuck and was escalated.`,
        figure: `Source: ${PITCH_SOURCES.blockedDays}.`,
      },
      apply: setExtra({ agentStage: 2 }),
    },
    {
      id: 'figure-days',
      label: `Blocked days: ${PITCH.blockedDaysToday} → ${PITCH.blockedDaysWithAriadne}`,
      notes: { talkingPoint: 'Per new hire: from 5–10 blocked business days to 1–3.', figure: `Source: ${PITCH_SOURCES.blockedDays}.` },
      apply: setExtra({ numbers: 1 }),
    },
    {
      id: 'figure-group',
      label: `${PITCH.hoursRecovered} hours per ${PITCH.groupSize} new hires`,
      notes: {
        talkingPoint: `For Taller's last group of ${PITCH.groupSize} alone: ${PITCH.hoursRecovered} paid hours recovered. Dollars only as an example at ${PITCH.exampleRate}.`,
        figure: `Source: ${PITCH_SOURCES.perGroup}. ${PITCH_SOURCES.rate}.`,
      },
      apply: setExtra({ numbers: 2 }),
    },
    {
      id: 'figure-scale',
      label: `CVS scale: ≈ ${PITCH.cvsWide1000Hours} hours a year`,
      notes: {
        talkingPoint: `At CVS scale, 1,000 new hires a year in the expected case recover about ${PITCH.cvsWide1000Hours} hours, the yearly work of about ${PITCH.ftePeopleAt1000} full-time people. And that only counts the new hires' blocked hours.`,
        figure: `Source: ${PITCH_SOURCES.cvsScale}. The volumes are examples; CVS knows its real number.`,
      },
      apply: setExtra({ numbers: 3 }),
    },
    {
      id: 'pilot',
      label: `The ${PILOT.days}-day pilot`,
      notes: {
        talkingPoint: `We propose a ${PILOT.days}-day pilot with Taller's next group, measured against this baseline. (The pitch also asks for the knowledge base to be owned by a named CVS team.)`,
        figure: `Source: ${PITCH_SOURCES.pilot}.`,
      },
      apply: showView('pilot'),
    },
  ],
  View,
};

export default scene;
