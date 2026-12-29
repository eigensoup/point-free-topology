import type { Metadata } from "next";
import { UnlockForm } from "@/components/film/UnlockForm";
import { Container, Eyebrow, Heading, TextLink } from "@/components/ui";
import { film } from "@/data/film";

export const metadata: Metadata = {
  title: film.title,
  robots: { index: false },
};

/** What proxy.ts shows at /what-is-the-point until the password is entered. */
export default function UnlockPage() {
  return (
    <section className="bg-ink text-mint-wash">
      <Container width="prose" className="py-24 sm:py-32">
        <Eyebrow tone="mint">A film about {film.subject}</Eyebrow>
        <Heading as="h1" size="hero" className="mt-6 text-mint-wash">
          {film.title}
        </Heading>
        <p className="mt-7 max-w-xl text-base leading-[1.75] text-mint-wash/80 sm:text-lg">
          The film premieres at the{" "}
          <TextLink
            href="/conferences/banaschewski100"
            className="text-iris-soft! decoration-iris-soft/40! hover:decoration-iris-soft!"
          >
            Banaschewski 100
          </TextLink>{" "}
          conference in January 2027. Until then, watching it takes a password.
        </p>
        <UnlockForm />
      </Container>
    </section>
  );
}
