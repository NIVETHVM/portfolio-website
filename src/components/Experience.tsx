import { WORK, TEACHING, type Role } from "@/data/experience";

function Rows({ label, items }: { label: string; items: Role[] }) {
  return (
    <div className="xp-group">
      <span className="mono xp-label rv">{label}</span>
      <ol className="xp-list">
        {items.map((r) => (
          <li key={r.role + r.org} className="xp-row rv">
            <span className="mono xp-when">
              {r.when}
              {r.now && <em className="xp-now">Now</em>}
            </span>
            <div className="xp-who">
              <h3 className="xp-role">{r.role}</h3>
              <span className="xp-org">{r.org}</span>
            </div>
            <div>
              <p className="xp-line">{r.line}</p>
              <span className="mono xp-tags">{r.tags.join(" · ")}</span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Experience() {
  return (
    <section id="experience" className="xp" aria-labelledby="xp-title">
      <div className="wrap">
        <h2 id="xp-title" className="disp sec-title rv">
          Experience
        </h2>
        <Rows label="Work" items={WORK} />
        <Rows label="Teaching" items={TEACHING} />
      </div>
    </section>
  );
}
