import { BrandBand } from "./BrandBand";
import { FollowUp } from "./FollowUp";
import { Hero } from "./Hero";
import { Services } from "./Services";
import { WhyUs } from "./WhyUs";

// Rhythm: hero (forest photo) > page > forest band > ivory > soft-green > footer (forest).
export const HomePage = () => {
  return (
    <div>
      <Hero />
      <Services />
      <BrandBand />
      <FollowUp />
      <WhyUs />
    </div>
  );
};
