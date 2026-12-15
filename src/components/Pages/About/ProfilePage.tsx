import { useParams } from "react-router-dom";
import { teamBios } from "../../../data/content";
import { PageIntro } from "../../Shared/CommonSections";

export const ProfilePage = () => {
  const { member } = useParams<{ member: string }>(); // Extract the name from the URL
  const profile = teamBios.find(
    (bio) => bio.name.split(" ")[0].toLowerCase() === member?.toLowerCase(),
  );

  if (!profile) {
    return <p className="section text-center text-error">Profile not found.</p>;
  }

  return (
    <>
      {/* Breadcrumb (Home / Who we are / Name) comes from the route registry inside PageIntro */}
      <PageIntro pageBannerInfo={{ title: profile.name, subtitle: profile.title }} />

      <section className="section" aria-label={`About ${profile.name}`}>
        <div className="wrap grid gap-12 md:grid-cols-12 md:gap-y-16 md:gap-x-6 lg:gap-x-12">
          <div className="md:col-span-4">
            <div className="photo aspect-square max-w-sm md:sticky md:top-28">
              <img
                alt={`Portrait of ${profile.name}`}
                width={240}
                height={240}
                className="object-top"
                src={profile.imageUrl}
              />
            </div>
          </div>
          <div className="prose-tempo md:col-span-8">
            {profile.bio.map((paragraph) => (
              <p key={paragraph} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
