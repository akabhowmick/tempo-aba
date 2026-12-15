import { ResourceLinks, ProcessBand } from "./FollowUp";
import { Hero } from "./Hero";
import { Services } from "./Services";
import { WhyUs } from "./WhyUs";

// Rhythm: hero (forest photo) > page > ivory > forest band > soft-green > footer (forest).
export const HomePage = () => {
  return (
    <div>
      <Hero />
      <Services />
      <ResourceLinks />
      <ProcessBand />
      <WhyUs />
    </div>
  );
};
