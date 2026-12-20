import { Danse } from "../../components/Danse";
import { Hero } from "../../components/Hero";

export default function FrenchHomePage() {
  return (
    <main id="main">
      <Hero locale="fr" />
      <Danse locale="fr" />
    </main>
  );
}
