import { useParams } from "react-router-dom";
import { teamBios } from "../../../data/content";
import { StatusMessage } from "../../Shared/Messages";

export const ProfilePage = () => {
  const { member } = useParams<{ member: string }>(); // Extract the name from the URL
  const profile = teamBios.find(
    (bio) => bio.name.split(" ")[0].toLowerCase() === member?.toLowerCase(),
  );

  if (!profile) {
    return (
      <div className="flex justify-center py-8">
        <StatusMessage isError>Profile not found.</StatusMessage>
      </div>
    );
  }

  return (
    <div className="font-roboto text-text py-8">
      <div className="container mx-auto px-4">
        {/* Breadcrumbs */}
        <nav className="mb-8" aria-label="Breadcrumb">
          <a className="text-link underline hover:text-link-hover" href="/">
            Home
          </a>
          <span className="mx-2 text-text"> &gt; </span>
          <a className="text-link underline hover:text-link-hover" href="/about/members">
            Who we are
          </a>
          <span className="mx-2 text-text"> &gt; </span>
          <span className="text-text">{profile.name}</span>
        </nav>

        {/* Profile Content */}
        <div className="flex flex-col md:flex-row items-start">
          {/* Left Column: Image, Name, and Title */}
          <div className="flex-shrink-0 mb-6 md:mb-0 md:mr-8 w-full md:w-1/3 text-center md:text-left">
            {/* Image */}
            <img
              alt={`Portrait of ${profile.name}`}
              width={240}
              height={240}
              className="rounded-xl w-60 h-60 object-cover object-top mx-auto md:mx-0"
              src={profile.imageUrl}
            />

            {/* Name and Title under the image */}
            <div className="mt-4">
              <h1 className="text-2xl font-bold text-text">{profile.name}</h1>
              <h2 className="text-xl text-text">{profile.title}</h2>
            </div>
          </div>

          {/* Right Column: Bio */}
          <div className="w-full md:w-2/3">
            {profile.bio.map((paragraph) => {
              return (
                <p className="text-text whitespace-pre-line mb-4" key={paragraph}>
                  {paragraph}
                </p>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
