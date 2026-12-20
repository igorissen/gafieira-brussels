import { Danse } from "../../../components/Danse";
import { Hero } from "../../../components/Hero";

export default function EnglishHomePage() {
  return (
    <main id="main">
      <Hero locale="en" />
      <Danse locale="en" />
    </main>
  );
}
