import { SectionHead } from "../../Shared/CommonSections";
import { VerticalTimeline, VerticalTimelineElement } from "react-vertical-timeline-component";
import "react-vertical-timeline-component/style.min.css";
import {
  FaUsers,
  FaPhone,
  FaCreditCard,
  FaUserMd,
  FaFileAlt,
  FaShieldAlt,
  FaCheckCircle,
  FaCalendarCheck,
  FaChartLine,
} from "react-icons/fa";

// Step interface
interface Step {
  number: number;
  icon: JSX.Element;
  description: string;
}

// Steps data
const steps: Step[] = [
  {
    number: 1,
    icon: <FaUsers className="text-white" />,
    description: "Child receives a diagnosis of autism spectrum disorders.",
  },
  {
    number: 2,
    icon: <FaPhone className="text-white" />,
    description: "Parent/caregiver contacts TEMPO ABA to discuss their child’s needs.",
  },
  {
    number: 3,
    icon: <FaCreditCard className="text-white" />,
    description:
      "The TEMPO ABA intake coordinator will verify benefits with health insurance providers or explore alternative payment options.",
  },
  {
    number: 4,
    icon: <FaUserMd className="text-white" />,
    description:
      "Once insurance coverage is confirmed, we will schedule an assessment with a licensed Behavior Analyst.",
  },
  {
    number: 5,
    icon: <FaFileAlt className="text-white" />,
    description: "Receive comprehensive reports and recommendations for services if applicable.",
  },
  {
    number: 6,
    icon: <FaShieldAlt className="text-white" />,
    description: "TEMPO ABA submits initial authorization to the insurance company.",
  },
  {
    number: 7,
    icon: <FaCheckCircle className="text-white" />,
    description: "Insurance approval.",
  },
  {
    number: 8,
    icon: <FaCalendarCheck className="text-white" />,
    description: "Schedule ABA treatment with your TEMPO ABA team.",
  },
  {
    number: 9,
    icon: <FaChartLine className="text-white" />,
    description: "Ongoing monitoring and evaluation.",
  },
];

// Steps Timeline component. Colors are tokens (inline styles take var()): deep-sage number badges on a
// sage line, page-colored cards with a hairline edge and ink text.
export const Steps = () => {
  return (
    <section className="section section--green" aria-labelledby="steps-heading">
      <div className="wrap">
        <SectionHead no="01" id="steps-heading" title="Step-by-step process" />
        <VerticalTimeline animate={false} layout="2-columns" className="steps-timeline mt-8" lineColor="var(--color-sage)">
          {steps.map((step) => (
            <VerticalTimelineElement
              key={step.number}
              className="vertical-timeline-element--work"
              contentStyle={{
                background: "var(--color-card)",
                color: "var(--color-text)",
                boxShadow: "none",
                borderRadius: 0,
                border: "1px solid var(--color-hairline)",
              }}
              contentArrowStyle={{ borderRight: "7px solid var(--color-card)" }}
              iconStyle={{
                background: "var(--color-deep-sage)",
                color: "var(--color-white)",
                boxShadow: "0 0 0 4px var(--color-soft-green)",
              }}
              icon={step.icon}
            >
              <h3 className="vertical-timeline-element-title text-h3">Step {step.number}</h3>
              <p className="!mt-3 !text-body !font-normal">{step.description}</p>
            </VerticalTimelineElement>
          ))}
        </VerticalTimeline>
      </div>
    </section>
  );
};
