import { Contact } from "../../../components/Contact";
import { Danse } from "../../../components/Danse";
import { Dates } from "../../../components/Dates";
import { Hero } from "../../../components/Hero";
import { Lieux } from "../../../components/Lieux";
import { Professeur } from "../../../components/Professeur";

export default function EnglishHomePage() {
  return (
    <main id="main">
      <Hero locale="en" />
      <Danse locale="en" />
      <Professeur locale="en" />
      <Lieux locale="en" />
      <Dates locale="en" />
      <Contact locale="en" />
    </main>
  );
}
