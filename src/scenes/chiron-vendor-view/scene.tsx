/**
 * Scene: Chiron vendor view (optional add-on, Proposal 2).
 * Only onboarding milestones leave CVS; the Taller vendor manager follows the
 * wave in Chiron and asks its agent who is blocked. Milestones are computed
 * from the dataset for the scene's clock (main new hire: from her requests).
 */
import { BRAND } from '../../config/brand';
import { NEW_HIRE, CHIRON_SHARING } from '../../data/dataset';
import { blockedAt, getVendorManager } from '../../data/selectors';
import { all, initialState, say, setClock, setExtra, showView } from '../../engine/helpers';
import type { Scene, SceneViewProps } from '../../engine/types';
import { AddonCard } from './AddonCard';
import { ChironView } from './ChironView';
import './chiron.css';

const vm = getVendorManager();
const firstName = NEW_HIRE.name.split(' ')[0];
const ASK_DAY = 2 as const;
const ASK_TIME = '3:05 PM';
const blockedWhenAsked = blockedAt(ASK_DAY, ASK_TIME);

function View(props: SceneViewProps) {
  return props.state.view === 'addon' ? <AddonCard /> : <ChironView {...props} />;
}

const scene: Scene = {
  id: 'chiron-vendor-view',
  title: `Optional add-on — ${BRAND.vendorPlatform} vendor view`,
  order: 40,
  theme: 'chiron',
  initialState: initialState(1, { view: 'addon', time: '5:00 PM', extra: {} }),
  steps: [
    {
      id: 'addon',
      label: 'Optional add-on: Proposal 2',
      notes: {
        talkingPoint: `A separate, optional proposal. ${BRAND.agentName} stands on its own and never depends on it. It needs CVS approval to share status outside CVS, and CVS can switch it off at any time.`,
      },
    },
    {
      id: 'wave',
      label: `${vm.name}'s view of the wave in ${BRAND.vendorPlatform}, Day 1`,
      notes: {
        talkingPoint: `${vm.name} is Taller's vendor manager. She has no CVS VM. Today she learns status through calls and emails. Here she sees her whole wave, milestone by milestone.`,
      },
      apply: showView('chiron'),
    },
    {
      id: 'day2',
      label: 'Day 2: milestones move, three people blocked',
      notes: {
        talkingPoint: `Day 2. Milestones arrive as they happen. ${firstName}'s test-environment access is blocked, exactly as we saw in Teams, and two others are blocked too. Today these are noticed late.`,
      },
      apply: setClock(2, '3:00 PM'),
    },
    {
      id: 'shared',
      label: "What's shared: three fields, nothing else",
      notes: {
        talkingPoint: `Only milestones leave CVS: ${CHIRON_SHARING.fields.map((f) => f.label.toLowerCase()).join(', ')}. No request IDs, no system names, no knowledge content, no patient or customer data. And CVS can switch it off at any time.`,
      },
      apply: setExtra({ panel: 'share' }),
    },
    {
      id: 'ask',
      label: `${vm.name} asks: who is still blocked?`,
      notes: { talkingPoint: `She asks ${BRAND.vendorPlatform}'s agent directly.` },
      apply: all(
        setClock(ASK_DAY, ASK_TIME),
        setExtra({ panel: 'chat' }),
        say('chiron-q', vm.id, 'Who is still blocked, and on what?', undefined, 'chiron'),
      ),
    },
    {
      id: 'answer',
      label: 'The agent lists exactly who is blocked',
      notes: {
        talkingPoint: 'Fewer status calls and emails, earlier and more precise escalations from the vendor, shared accountability.',
      },
      apply: say(
        'chiron-a',
        'chiron',
        `${blockedWhenAsked.length} people in your wave are blocked right now:`,
        { kind: 'blocked-list', title: 'Blocked now', day: ASK_DAY, time: ASK_TIME },
        'chiron',
      ),
    },
    {
      id: 'day3',
      label: `Day 3: ${firstName} fully set up`,
      notes: {
        talkingPoint: `Day 3: ${firstName} is fully set up, in step with what we saw in Teams. The blocked people were noticed on Day 2, not a week later.`,
      },
      apply: all(setClock(3, '4:00 PM'), setExtra({ panel: undefined })),
    },
  ],
  View,
};

export default scene;
