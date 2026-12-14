import { FaClipboardCheck, FaCogs, FaComment, FaHome, FaLightbulb, FaUsers } from "react-icons/fa";
import { SectionHead } from "../Shared/CommonSections";

const contentData = [
  {
    title: "Language and Communication",
    description:
      "We assist learners in developing language and communication skills. Through functional communication training, we enable them to express their wants and needs effectively.",
    icon: FaComment,
  },
  {
    title: "Social Skills",
    description:
      "Our social skills program aims to develop a comprehensive plan for generalization and transfer of skills across various settings, individuals, situations, and time.",
    icon: FaUsers,
  },
  {
    title: "Adaptive Behavior",
    description:
      "We focus on enhancing adaptive behavior by teaching individuals the necessary skills to improve their independence and quality of life, making it easier for them to navigate their environments and engage with others.",
    icon: FaCogs,
  },
  {
    title: "Skill Acquisition",
    description:
      "Goals will be established based on specific, measurable, achievable, and relevant criteria derived from assessment results, fostering independence and enhancing the overall quality of life.",
    icon: FaLightbulb,
  },
  {
    title: "Behavior Management",
    description:
      "ABA focuses on understanding the function of a child’s behavior and using this insight to teach more appropriate alternative behaviors, creating a supportive environment that promotes learning and social interaction.",
    icon: FaClipboardCheck,
  },
  {
    title: "Independent Living Skills",
    description:
      "We empower individuals to independently complete daily living skills and functional routines, selecting tailored goals based on their strengths and areas for improvement.",
    icon: FaHome,
  },
];

export const WhyUs = () => {
  return (
    <section className="section section--green" aria-labelledby="focus-title">
      <div className="wrap">
        <SectionHead no="03" label="What we do" id="focus-title" title="Focus Areas" />
        <ul className="mt-14 grid md:mt-20 md:grid-cols-2 lg:grid-cols-3">
          {contentData.map((item, i) => (
            <li
              key={item.title}
              className={`rule-strong py-10 md:py-12 ${i % 3 !== 2 ? "lg:pr-10" : ""} ${i % 3 !== 0 ? "lg:pl-10" : ""}`}
            >
              <item.icon size={36} className="text-accent" aria-hidden="true" />
              <h3 className="mt-6 text-h3">{item.title}</h3>
              <p className="mt-3 text-small text-muted">{item.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
