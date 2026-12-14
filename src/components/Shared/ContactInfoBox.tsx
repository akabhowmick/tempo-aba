import { useState } from "react";
import { CareerForm } from "../Pages/CareersPage/CareerForm";
import { ContactForm } from "../Pages/ContactPage/ContactForm";

type InquiryType = "parent" | "career";

const choiceButtonStyles =
  "flex-1 border border-deep-sage bg-page px-6 py-10 font-display text-h3 text-ink transition-colors duration-300 hover:bg-deep-sage hover:text-white";

export const ContactInfoBox = () => {
  const [inquiryType, setInquiryType] = useState<InquiryType | null>(null);

  if (!inquiryType) {
    return (
      <div className="text-center">
        <h2 className="mb-10 text-h3">What brings you here today?</h2>
        <div className="flex flex-col justify-center gap-6 sm:flex-row">
          <button
            type="button"
            className={choiceButtonStyles}
            onClick={() => setInquiryType("parent")}
          >
            Services for my child
          </button>
          <button
            type="button"
            className={choiceButtonStyles}
            onClick={() => setInquiryType("career")}
          >
            Careers at TEMPO ABA
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setInquiryType(null)}
        className="arrow-link"
      >
        ‹ Choose a different option
      </button>

      {inquiryType === "career" ? <CareerForm /> : <ContactForm />}
    </div>
  );
};
