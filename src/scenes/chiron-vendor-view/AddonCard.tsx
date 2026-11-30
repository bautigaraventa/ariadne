import { BRAND } from '../../config/brand';
import { CHIRON_SHARING } from '../../data/dataset';

/** Transition card: makes clear this is the optional add-on, separate from the agent. */
export function AddonCard() {
  return (
    <div className="addon" data-testid="addon-marker">
      <div className="addon-tag">Optional add-on</div>
      <div className="addon-proposal">Proposal 2</div>
      <h1>Vendor status visibility with {BRAND.vendorPlatform}</h1>
      <p>
        Separate from {BRAND.agentName}. Proposal 1 stands on its own and never depends on it.
      </p>
      <ul>
        <li>Only onboarding milestones leave CVS: {CHIRON_SHARING.fields.map((f) => f.label.toLowerCase()).join(', ')}.</li>
        <li>{CHIRON_SHARING.approval}.</li>
        <li>{CHIRON_SHARING.switchOff}.</li>
      </ul>
    </div>
  );
}
