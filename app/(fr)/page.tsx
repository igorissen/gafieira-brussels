import { Contact } from "../../components/Contact";
import { Danse } from "../../components/Danse";
import { Dates } from "../../components/Dates";
import { Hero } from "../../components/Hero";
import { Lieux } from "../../components/Lieux";
import { Professeur } from "../../components/Professeur";

export default function FrenchHomePage() {
  return (
    <main id="main">
      <Hero locale="fr" />
      <Danse locale="fr" />
      <Professeur locale="fr" />
      <Lieux locale="fr" />
      <Dates locale="fr" />
      <Contact locale="fr" />
    </main>
  );
}
