import { useState } from "react";
import { CareerForm } from "../Pages/CareersPage/CareerForm";
import { ContactForm } from "../Pages/ContactPage/ContactForm";

type InquiryType = "parent" | "career";

const choiceButtonStyles =
  "flex-1 px-6 py-8 text-lg font-semibold text-primary bg-transparent border-2 border-primary rounded-xl transition-all duration-200 hover:bg-surface-alt";

export const ContactInfoBox = () => {
  const [inquiryType, setInquiryType] = useState<InquiryType | null>(null);

  if (!inquiryType) {
    return (
      <div className="max-w-3xl mx-auto my-12 sm:mt-16 text-center">
        <h2 className="text-2xl font-bold text-heading mb-8">What brings you here today?</h2>
        <div className="flex flex-col sm:flex-row gap-6 justify-center">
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
    <div className="max-w-5xl mx-auto my-12 sm:mt-16">
      <button
        type="button"
        onClick={() => setInquiryType(null)}
        className="text-link font-semibold underline hover:text-link-hover"
      >
        ‹ Choose a different option
      </button>

      {inquiryType === "career" ? <CareerForm /> : <ContactForm />}
    </div>
  );
};
