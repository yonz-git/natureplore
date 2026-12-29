"use client";

// B4, B5 · Organism

import Link from "next/link";

import { ArrowIcon, BackIcon, BookmarkIcon, ChevronIcon, EyeOffIcon, ShareIcon } from "@/components/ui/Icons";
import { ActionRow, ClaimCard, MonthGrid, SpotMark } from "@/components/shared/SpotParts";
import { OrganismSiblings } from "@/features/organisms/OrganismSiblings";
import type { Organism } from "@/lib/organisms";
import { leaveFor } from "@/lib/back";
import { docById, docLine } from "@/lib/docs";
import { useSaved } from "@/lib/saved";
import { organismPhoto } from "@/lib/photos";
import { routeById } from "@/lib/routes";

function Actions({ o }: { o: Organism }) {
  const { isSaved, toggle } = useSaved();
  const name = `${o.name} ${o.close}`.trim();
  const saved = isSaved(`org:${o.id}`);
  const share = async () => {
    const data = { title: name, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else await navigator.clipboard.writeText(location.href);
    } catch {
    }
  };
  return (
    <div className="org-actions">
      <button
        type="button"
        className="round glass glass-pin"
        aria-pressed={saved}
        aria-label={`Save ${name}`}
        onClick={() => toggle(`org:${o.id}`)}
      >
        <BookmarkIcon size={20} filled={saved} />
      </button>
      <button type="button" className="round glass glass-pin" aria-label="Share" onClick={share}>
        <ShareIcon size={20} />
      </button>
    </div>
  );
}

function RecordedSpot({ at }: { at: NonNullable<Organism["where"]>[number] }) {
  const route = routeById(at.route ?? "linum");
  return (
    <Link href={`/map/route/${route?.id ?? "linum"}?spot=${at.n}`} className="org-box org-spot">
      <span className="org-spot-photo">
        {route?.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={route.image} alt="" />
        )}
        <SpotMark n={at.n} />
      </span>
      <span className="org-spot-text">
        <span>Recorded at spot {at.n}</span>
        <b>{at.name}</b>
        {route && <span>{route.name}</span>}
      </span>
      <ChevronIcon size={18} />
    </Link>
  );
}

function lastOnItsLine(line: string) {
  const at = line.lastIndexOf(", last recorded ");
  if (at < 0) return line;
  return (
    <>
      {line.slice(0, at)}
      <br />
      Last recorded {line.slice(at + ", last recorded ".length)}
    </>
  );
}

export default function OrganismPage({ o, back, walk = false, route }: { o: Organism; back: { href: string; label: string }; walk?: boolean; route?: string }) {
  const photo = organismPhoto(`${o.name} ${o.close}`.trim());
  const side = Boolean(o.claim || o.impact || o.docs);
  const name = `${o.name} ${o.close}`.trim();

  return (
    <section className={`org${walk ? " is-walk" : ""}`} aria-labelledby="org-title">
      <div className="org-top">
        <Link href={back.href} className="round glass glass-pin back-top" aria-label={back.label}>
          <BackIcon size={20} />
        </Link>
        <Actions o={o} />
      </div>

      <div className={`org-sheet glass glass-top${side ? "" : " is-solo"}`}>
        <div className="org-main">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="org-photo" src={photo.src} alt={name.trim()} />
          ) : (
            <div className="org-photo" role="img" aria-label={`Photograph of the ${name.toLowerCase()} to come`} />
          )}
          <h1 id="org-title" className="org-title">
            {o.name && `${o.name} `}<em>{o.close}</em>
          </h1>
          <p className="org-kind">
            {o.kind}, <i>{o.latin}</i>
          </p>
          {o.where?.[0] && !o.generalised ? (
            <RecordedSpot at={o.where[0]} />
          ) : (
            o.scope && <p className="org-scope">{o.scope}</p>
          )}

          {o.generalised ? (
            <>
              <div className="org-box">
                <h2 className="org-h3 org-h3-icon">
                  <EyeOffIcon size={20} />
                  Location generalised
                </h2>
                <p className="org-soft">{o.generalised.text}</p>
                <div className="org-area" aria-hidden="true">
                  <span className="org-area-ring" />
                  <span className="org-area-tag">recorded area, not an exact point</span>
                </div>
              </div>
              <p className="org-small">{o.generalised.record}</p>
            </>
          ) : (
            <div className="org-box org-record">
              <p className="org-record-title">{o.record.title}</p>
              <ul className="org-record-lines">
                {o.record.lines.map((l) => (
                  <li key={l} className="org-small">
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {o.why && (
            <>
              <h2 className="org-h2">Why it’s here</h2>
              <p className="org-body">{o.why}</p>
            </>
          )}

          <h2 className="org-h2">When to look</h2>
          {o.season ? (
            <>
              <MonthGrid months={o.season} label="Most recorded" />
              <p className="org-small">{o.when}</p>
            </>
          ) : (
            <p className="org-body org-when">{o.when}</p>
          )}

          {o.where && (
            <>
              <h2 className="org-h2">
                Where it’s <em>recorded</em>
              </h2>
              <ol className="fb-card fb-rows">
                {o.where.map((w) => (
                  <li key={`${w.route ?? "linum"}-${w.n}`}>
                    <Link href={`/map/route/${w.route ?? "linum"}?spot=${w.n}`} className="fb-row">
                      <SpotMark n={w.n} />
                      <span className="fb-row-text">
                        <b>
                          Spot {w.n}, {w.name}
                        </b>
                        <span>{lastOnItsLine(w.line)}</span>
                      </span>
                      <ChevronIcon size={18} />
                    </Link>
                  </li>
                ))}
              </ol>
            </>
          )}

          {o.generalised && <p className="org-small org-note">{o.generalised.note}</p>}

          <OrganismSiblings o={o} route={route} />
        </div>

        {side && <aside className="org-side">

          {(o.claim || o.impact) && (
            <h2 className="org-h2 org-h2-first">
              Impact <em>here</em>
            </h2>
          )}
          {o.claim && (
            <div className="fb-stack">
              <ClaimCard claim={o.claim} />
              {o.rule && <ActionRow spot={o.rule} className="fb-card" />}
            </div>
          )}
          {o.impact && (
            <div className="org-box org-impact">
              <p className="org-body">{o.impact.text}</p>
              <p className="org-small">{o.impact.source}</p>
              <hr />
              <h3 className="org-h3">What you can do</h3>
              <ul className="org-rows">
                {o.actions?.map((a) => (
                  <li key={a.title}>
                    <button type="button" className="org-row" aria-disabled="true">
                      <span>
                        <b>{a.title}</b>
                        <span>{a.sub}</span>
                      </span>
                      <span className="sr-only">, not built in the prototype yet</span>
                      <ArrowIcon size={20} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {o.docs && (
            <>
              <h2 className={o.claim || o.impact ? "org-h2" : "org-h2 org-h2-first"}>Documentaries</h2>
              {o.docs.map((id) => {
                const d = docById(id)!;
                const href = `/learn/documentaries/${id}`;
                return (
                  <Link key={id} href={href} className="org-box org-doc" onClick={() => leaveFor(href)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="org-doc-thumb" src={d.photo.src} alt="" />
                    <span>
                      <b>{d.title}</b>
                      <span>{docLine(d)}</span>
                    </span>
                    <ChevronIcon size={18} />
                  </Link>
                );
              })}
            </>
          )}
        </aside>}
      </div>
    </section>
  );
}
