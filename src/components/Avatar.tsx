import { BRAND } from '../config/brand';
import { getPerson } from '../data/selectors';
import { AgentMark } from './AgentMark';

const PALETTE = ['#8a5a44', '#4f6d8a', '#6b4f8a', '#3f7a5c', '#8a6f3f', '#7a3f55'];

/** Avatar for a dataset person id, or 'agent'. Initials only — no photos of anyone. */
export function Avatar({ id, size = 32 }: { id: string; size?: number }) {
  if (id === 'agent') return <AgentMark size={size} />;
  const p = getPerson(id);
  const color = PALETTE[[...p.id].reduce((n, c) => n + c.charCodeAt(0), 0) % PALETTE.length];
  return (
    <span className="avatar" style={{ width: size, height: size, background: color, fontSize: size * 0.38 }} title={p.name}>
      {p.initials}
    </span>
  );
}

export const displayName = (id: string) => (id === 'agent' ? BRAND.agentName : getPerson(id).name);
