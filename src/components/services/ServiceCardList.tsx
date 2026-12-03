import { motion, useReducedMotion, type Variants } from "motion/react";
import { Check } from "lucide-react";
import { Eyebrow } from "../features/Eyebrow";
import type { Service } from "../../data/servicesDetails";

import "./ServiceCardList.css";

type ServiceCardListProps = {
  services: readonly Service[];
};

const serviceCardVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: ({ index, servicesLength }: { index: number; servicesLength: number }) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay:
        (servicesLength === 5
          ? index < 2
            ? index
            : index - 2
          : servicesLength === 2
            ? index
            : index % 3) * 0.16,
      duration: 1.05,
      ease: [0.4, 0, 0.2, 1],
    },
  }),
};

export function ServiceCardList({ services }: ServiceCardListProps) {
  const shouldAnimate = !useReducedMotion();

  return (
    <div
      className={`services-details-layout${services.length === 2 ? " services-details-layout--two" : services.length === 5 ? " services-details-layout--five" : ""}`}
    >
      {services.map((service, index) => (
        <motion.article
          className="services-details-card border-line"
          key={service.number}
          custom={{ index, servicesLength: services.length }}
          variants={serviceCardVariants}
          initial={shouldAnimate ? "hidden" : false}
          whileInView={shouldAnimate ? "visible" : undefined}
          viewport={{ once: true, amount: 0.2 }}
        >
          <div className="services-details-card-header">
            <span className="services-details-number">{service.number}</span>
            <Eyebrow>{service.eyebrow}</Eyebrow>
          </div>

          <h3>{service.title}</h3>
          {service.description && (
            <p className="services-details-description">
              {service.description}
            </p>
          )}

          {service.details.length > 0 && (
            <ul>
              {service.details.map((detail) => (
                <li key={detail}>
                  <Check size={16} aria-hidden="true" />
                  {detail}
                </li>
              ))}
            </ul>
          )}

          {service.price && (
            <div className="services-details-card-footer">
              <p className="services-details-price">{service.price}</p>
            </div>
          )}
        </motion.article>
      ))}
    </div>
  );
}