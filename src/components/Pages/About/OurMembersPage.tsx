import { Link } from "react-router-dom";
import { pageBanners, teamBios } from "../../../data/content";
import { SubPageTitle } from "../../Shared/CommonSections";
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
  <div className="text-center mt-5 px-4 w-full sm:w-1/2">
    <div className="w-48 h-48 mx-auto mb-4">
      <img
        alt={`Portrait of ${name}`}
        loading="lazy"
        decoding="async"
        width={192}
        height={192}
        className="rounded-xl w-48 h-48 object-cover object-top mx-auto md:mx-0"
        src={imageUrl}
      />
    </div>
    <h2 className="text-xl font-bold text-text mt-2">
      {name} - <span className="text-text">{credentials}</span>
    </h2>
    <p className="text-md font-semibold text-text">{title}</p>
    <p className="text-sm text-text mt-2 py-2">{truncateText(bio, 250)}</p>
    <Link
      to={profileLink}
      className="text-link underline font-semibold mt-2 inline-block hover:text-link-hover"
      onClick={() => {
        window.scrollTo(0, 0); // Scroll to top
      }}
    >
      Learn More about {name.split(" ")[0]}
    </Link>
  </div>
);

export const OurMembersPage = () => (
  <div className="container mx-auto px-4 py-8">
    <SubPageTitle pageBannerInfo={pageBanners.members} />

    <ContentSection
      paragraph={membersContent.paragraph4}
      image={whoWeAreImage}
      alt="Two TEMPO ABA team members working at a table in the office"
      index={2}
    />

    <h2 className="text-4xl font-bold mt-8 mb-4 text-center">Our Team</h2>

    <div className="flex flex-wrap justify-center">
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
    </div>
  </div>
);
