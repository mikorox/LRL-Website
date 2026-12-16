import { notFound } from "next/navigation";
import { FaInstagram, FaFacebook, FaYoutube, FaTiktok, FaGlobe } from "react-icons/fa";
import TeamCrest from "@/components/TeamCrest";
import { getSettings, getTeamBySlug } from "@/lib/data";
import { getLeagueHubSquad } from "@/lib/leaguehub";

export const dynamic = "force-dynamic";

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const team = await getTeamBySlug(slug);
  if (!team) notFound();

  const [settings, hubSquad] = await Promise.all([
    getSettings(),
    getLeagueHubSquad(team.name),
  ]);
  // LeagueHub is the source of truth; fall back to the squad stored in the DB.
  const squad = hubSquad ?? team.squad.map((p) => ({ name: p.name, imageUrl: "" }));

  const socials = [
    { href: team.socials.instagram, label: "Instagram", Icon: FaInstagram },
    { href: team.socials.facebook, label: "Facebook", Icon: FaFacebook },
    { href: team.socials.youtube, label: "YouTube", Icon: FaYoutube },
    { href: team.socials.tiktok, label: "TikTok", Icon: FaTiktok },
    { href: team.socials.website, label: "Website", Icon: FaGlobe },
  ].filter((s) => s.href);

  return (
    <>
      <section
        className="relative overflow-hidden border-b border-navy-line"
        style={{
          background: `linear-gradient(135deg, ${team.colorPrimary} 0%, #021329 65%)`,
        }}
      >
        {team.logo && (
          <div
            className="animate-flag-wave pointer-events-none absolute -right-16 top-1/2 -translate-y-1/2 h-72 w-72 sm:h-96 sm:w-96 opacity-[0.1]"
            style={{
              backgroundImage: `url(${team.logo})`,
              backgroundSize: "contain",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "center",
            }}
            aria-hidden="true"
          />
        )}
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 flex flex-col sm:flex-row items-center sm:items-end gap-8">
          <TeamCrest team={team} size={140} />
          <div className="text-center sm:text-left">
            <h1 className="font-accent text-5xl sm:text-6xl">{team.name}</h1>
            <p className="mt-3 text-white/80 max-w-md">{team.tagline}</p>
            {socials.length > 0 && (
              <div className="mt-5 flex items-center justify-center sm:justify-start gap-4 text-white/80">
                {socials.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="hover:text-gold-light transition-colors"
                  >
                    <Icon size={20} />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 space-y-14">
        <div>
          <h2 className="font-accent text-2xl text-gold-light mb-4">About the Team</h2>
          <p className="text-white/80 leading-relaxed max-w-3xl whitespace-pre-line">{team.bio}</p>
        </div>

        <div>
          <h2 className="font-accent text-2xl text-gold-light mb-4">Squad</h2>
          {squad.length === 0 ? (
            <p className="text-white/60 text-sm">Squad announcement coming soon.</p>
          ) : (
            <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {squad.map((p) => (
                <li
                  key={p.name}
                  className="relative flex flex-col justify-end overflow-hidden rounded-sm border border-navy-line"
                  style={{
                    background: `linear-gradient(135deg, ${team.colorPrimary}59 0%, #021329 80%)`,
                  }}
                >
                  {team.logo && (
                    <div
                      className="pointer-events-none absolute right-0 top-4 w-[140%] aspect-square translate-x-1/2 opacity-30 [mask-image:linear-gradient(to_bottom,black_45%,transparent_90%)]"
                      style={{
                        backgroundImage: `url(${team.logo})`,
                        backgroundSize: "contain",
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "center",
                      }}
                      aria-hidden="true"
                    />
                  )}
                  {settings.showPlayerPhotos && p.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      loading="lazy"
                      className="relative block aspect-[4/5] w-full object-cover object-top [mask-image:linear-gradient(to_bottom,black_60%,transparent)]"
                    />
                  )}
                  <div className="relative flex items-center justify-center p-4 min-h-20 text-center">
                    <p className="font-semibold text-sm sm:text-base leading-snug">{p.name}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 className="font-accent text-2xl text-gold-light mb-4">Team Partners</h2>
          {team.partners.length === 0 ? (
            <p className="text-white/60 text-sm">Partner announcements coming soon.</p>
          ) : (
            <ul className="flex flex-wrap gap-4">
              {team.partners.map((p) =>
                p.startsWith("/uploads/") || p.startsWith("http") ? (
                  <li
                    key={p}
                    className="flex h-28 w-44 items-center justify-center rounded-sm border border-navy-line bg-navy-950 p-4"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p} alt="Team partner" loading="lazy" className="max-h-full max-w-full object-contain" />
                  </li>
                ) : (
                  <li key={p} className="rounded-sm border border-navy-line px-4 py-2 text-sm">
                    {p}
                  </li>
                )
              )}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
