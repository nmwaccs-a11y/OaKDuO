import type { Metadata } from "next";
import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { Process } from "@/components/Process";
import { Proof } from "@/components/Proof";
import { Services } from "@/components/Services";
import { Work } from "@/components/Work";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <Services />
      <Process />
      <Work />
      <Proof />
      <Contact />
    </>
  );
}
