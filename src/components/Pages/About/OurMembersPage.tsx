import { Link } from "react-router-dom";
import { pageBanners, teamBios } from "../../../data/content";
import { PageIntro, SectionHead, Arrow } from "../../Shared/CommonSections";
import { membersContent } from "../../../data/memberContent";
import { ContentSection } from "./ContentSection";
import whoWeAreImage from "../../../assets/siteImages/new/IMG_9027.jpg";

// Helper function to truncate bio text
const truncateText = (text: string, charLimit: number) => {
  return text.length > charLimit ? `${text.substring(0, charLimit)}...` : text;
};

const TeamBioCard = ({
  name,
  title,
  bio,
  imageUrl,
  profileLink,
  credentials,
}: {
  name: string;
  title: string;
  bio: string;
  imageUrl: string;
  profileLink: string;
  credentials: string;
}) => (
  <li className="rule-strong flex flex-wrap gap-8 pt-8">
    <div className="photo aspect-square w-40 shrink-0">
      <img
        alt={`Portrait of ${name}`}
        loading="lazy"
        decoding="async"
        width={192}
        height={192}
        className="object-top"
        src={imageUrl}
      />
    </div>
    <div className="min-w-0 flex-1 basis-[14rem]">
      <h3 className="text-h3">
        {name} - <span className="text-small font-normal text-muted">{credentials}</span>
      </h3>
      <p className="mt-3 font-semibold">{title}</p>
      <p className="mt-3 text-small text-muted">{truncateText(bio, 250)}</p>
      <Link
        to={profileLink}
        className="arrow-link mt-5"
        onClick={() => {
          window.scrollTo(0, 0); // Scroll to top
        }}
      >
        <span className="link-u">Learn More about {name.split(" ")[0]}</span>
        <Arrow />
      </Link>
    </div>
  </li>
);

export const OurMembersPage = () => (
  <>
    <PageIntro pageBannerInfo={pageBanners.members} />

    <section className="section" aria-label="Our story">
      <div className="wrap">
        <ContentSection
          paragraph={membersContent.paragraph4}
          image={whoWeAreImage}
          alt="Two TEMPO ABA team members working at a table in the office"
          index={2}
        />
      </div>
    </section>

    <section className="section section--green" aria-labelledby="team-title">
      <div className="wrap">
        <SectionHead no="01" id="team-title" title="Our Team" />
        <ul className="mt-14 grid grid-cols-[repeat(auto-fit,minmax(min(100%,28rem),1fr))] gap-x-16 gap-y-14 md:mt-20">
          {teamBios.map((member) => (
            <TeamBioCard
              key={member.name}
              credentials={member.credentials}
              name={member.name}
              title={member.title}
              bio={member.bio.join(" ")}
              imageUrl={member.imageUrl}
              profileLink={member.profileLink}
            />
          ))}
        </ul>
      </div>
    </section>
  </>
);
