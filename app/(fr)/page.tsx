import { Danse } from "../../components/Danse";
import { Hero } from "../../components/Hero";
import { Professeur } from "../../components/Professeur";

export default function FrenchHomePage() {
  return (
    <main id="main">
      <Hero locale="fr" />
      <Danse locale="fr" />
      <Professeur locale="fr" />
    </main>
  );
}
