import type { Metadata } from "next";
import { Eyebrow } from "@/components/ui/eyebrow";
import { PillLink } from "@/components/ui/pill-link";
import { RoundedPanel } from "@/components/ui/rounded-panel";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { contactInfo } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Page introuvable — Élégance Paysage",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="bg-sand-100 pt-[110px]">
        <RoundedPanel surround="sand" className="text-center">
          <Eyebrow className="reveal text-stone-400">Erreur 404</Eyebrow>
          <h1 className="reveal mx-auto mt-[26px] max-w-[1100px] text-[clamp(46px,7.5vw,112px)] leading-none tracking-[-0.06em]">
            Cette allée
            <br />
            <em className="font-[Georgia,serif] font-normal text-sage-500">n&rsquo;a pas encore été tracée.</em>
          </h1>
          <p className="reveal mx-auto mt-8 max-w-[520px] text-[17px] leading-relaxed text-stone-200">
            La page que vous cherchez a dû être emportée par le vent, ou n&rsquo;existe pas (encore).
            Retournez sur un chemin que l&rsquo;on a déjà entretenu.
          </p>
          <div className="reveal mt-10 flex flex-wrap justify-center gap-[15px] max-[650px]:flex-col max-[650px]:items-stretch">
            <PillLink href="/" variant="filled">
              Retour à l&rsquo;accueil
            </PillLink>
            <PillLink href="/galerie">Voir nos réalisations</PillLink>
            <PillLink href={contactInfo.phoneHref}>{contactInfo.phone}</PillLink>
          </div>
        </RoundedPanel>
      </main>
      <SiteFooter />
    </>
  );
}
