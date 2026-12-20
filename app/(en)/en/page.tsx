import { Danse } from "../../../components/Danse";
import { Hero } from "../../../components/Hero";
import { Professeur } from "../../../components/Professeur";

export default function EnglishHomePage() {
  return (
    <main id="main">
      <Hero locale="en" />
      <Danse locale="en" />
      <Professeur locale="en" />
    </main>
  );
}
