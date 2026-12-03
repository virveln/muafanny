
import { motion, useReducedMotion, type Variants } from "motion/react";
import { Accordion } from "@mantine/core";
import { bridalFaqContent } from "../../data/bridalFaq";
import { Eyebrow } from "../features/Eyebrow";
import "./BridalFAQ.css";

const faqRevealVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.82,
      delayChildren: 0.15,
      staggerChildren: 0.14,
      ease: [0.4, 0, 0.2, 1],
    },
  },
};

const faqItemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.05,
      ease: [0.4, 0, 0.2, 1],
    },
  },
};

const MotionAccordionItem = motion.create(Accordion.Item);

export function BridalFAQ() {
  const shouldAnimate = !useReducedMotion();

  return (
    <motion.section
      id="faq-brollop"
      className=" bridal-faq section-top "
      aria-labelledby="bridal-faq-title"
      variants={faqRevealVariants}
      initial={shouldAnimate ? "hidden" : false}
      whileInView={shouldAnimate ? "visible" : undefined}
      viewport={{ once: true, amount: 0.15 }}
    >
      <div className="page-heading">
        <Eyebrow>{bridalFaqContent.eyebrow}</Eyebrow>
        <h2 id="bridal-faq-title">{bridalFaqContent.heading} <em>{bridalFaqContent.headingItalic}</em></h2>
        <p>{bridalFaqContent.description}</p>
      </div>

      <Accordion
        className="bridal-faq__list"
        variant="default"
        chevronPosition="right"
        transitionDuration={shouldAnimate ? 200 : 0}
        radius={0}
        multiple
      >
        {bridalFaqContent.questions.map((item, index) => (
          <MotionAccordionItem
            key={item.question}
            value={item.question}
            className="bridal-faq__item"
            variants={faqItemVariants}
          >
            <Accordion.Control>
              <span className="bridal-faq__question-row">
                <span className="bridal-faq__number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="bridal-faq__question">
                  {item.question}
                </span>
              </span>
            </Accordion.Control>

            <Accordion.Panel>
              <div className="bridal-faq__answer">
                {item.answer.map((paragraph, paragraphIndex) => (
                  <p key={paragraphIndex}>{paragraph}</p>
                ))}

                {item.tips && (
                  <ul className="bridal-faq__tips">
                    {item.tips.map((tip) => (
                      <li key={tip.title}>
                        <strong>{tip.title}:</strong>{" "}
                        {tip.text}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Accordion.Panel>
          </MotionAccordionItem>
        ))}
      </Accordion>
    </motion.section>
  );
}
