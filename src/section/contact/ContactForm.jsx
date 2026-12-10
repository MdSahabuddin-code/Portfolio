import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiChevronDown,
  FiSearch,
  FiSend,
  FiX,
} from "react-icons/fi";

import darkLogo from "../../assets/logo/S-DevWorks-Dark.webp";
import lightLogo from "../../assets/logo/S-DevWorks-Light.webp";
import CountryFlag from "../../components/CountryFlag";
import useSectionParallax from "../../hooks/useSectionParallax";
import { submitContactForm } from "../../services/contactService";
import Fireflies from "../../components/FireFlies";
import {
  validateEmailAddress,
  validateFullName,
} from "../../utils/contactValidation";
import {
  COUNTRY_CODES,
  findCountryEntry,
  validateCountryCode,
  validatePhoneWithCountry,
} from "../../utils/countryCodes";

import "../../styles/contact/contact-form.css";
import "../../styles/fireflies.css";

const initialForm = {
  name: "",
  email: "",
  countryCode: "+91",
  phone: "",
  message: "",
};

const FIELD_NAMES = ["name", "email", "countryCode", "phone", "message"];
const MAX_MESSAGE_LENGTH = 1000;

function validateField(field, value, allFields) {
  const trimmedValue = String(value ?? "").trim();

  switch (field) {
    case "name":
      return validateFullName(trimmedValue);

    case "email":
      return validateEmailAddress(trimmedValue);

    case "countryCode":
      return validateCountryCode(trimmedValue);

    case "phone":
      return validatePhoneWithCountry(allFields.countryCode, trimmedValue).error;

    case "message":
      if (!trimmedValue) return "Please tell us about your project.";
      if (trimmedValue.length < 5) {
        return "Message must contain at least 5 characters.";
      }
      if (trimmedValue.length > MAX_MESSAGE_LENGTH) {
        return "Message cannot exceed 1000 characters.";
      }
      return "";

    default:
      return "";
  }
}

function ContactForm() {
  const sectionRef = useSectionParallax(0.3);
  const fieldRefs = useRef({});
  const countryPickerRef = useRef(null);
  const countrySearchRef = useRef(null);
  const resetTimerRef = useRef(null);

  const [formData, setFormData] = useState(initialForm);
  const [selectedIso, setSelectedIso] = useState("IN");
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [activeField, setActiveField] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [isResetting, setIsResetting] = useState(false);
  const [successModal, setSuccessModal] = useState(null);

  const selectedCountry =
    COUNTRY_CODES.find(
      (item) => item.iso === selectedIso && item.code === formData.countryCode
    ) ||
    findCountryEntry(formData.countryCode) ||
    COUNTRY_CODES[0];

  const filteredCountries = useMemo(() => {
    const query = countrySearch.trim().toLowerCase();
    if (!query) return COUNTRY_CODES;
    return COUNTRY_CODES.filter(
      (country) =>
        country.name.toLowerCase().includes(query) ||
        country.code.toLowerCase().includes(query) ||
        country.iso.toLowerCase().includes(query)
    );
  }, [countrySearch]);

  useEffect(() => {
    if (!isCountryOpen) return undefined;

    const handleOutsideClick = (event) => {
      if (
        countryPickerRef.current &&
        !countryPickerRef.current.contains(event.target)
      ) {
        setIsCountryOpen(false);
        setCountrySearch("");
        setActiveField((prev) => (prev === "countryCode" ? null : prev));
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsCountryOpen(false);
        setCountrySearch("");
        setActiveField(null);
        fieldRefs.current.countryCode?.focus();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCountryOpen]);

  // Reveal section when it enters the viewport.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add("contact-form-visible");
          observer.unobserve(section);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, [sectionRef]);

  // Allow dismissing the confirmation popup with Escape.
  useEffect(() => {
    if (!successModal) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSuccessModal(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [successModal]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!successModal) return undefined;

    const handleModalKeyDown = (event) => {
      if (event.key === "Escape") {
        setSuccessModal(null);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleModalKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleModalKeyDown);
    };
  }, [successModal]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextForm = {
      ...formData,
      [name]: value,
    };

    setFormData(nextForm);
    setSubmitStatus(null);

    setErrors((previous) => {
      const updated = { ...previous };

      if (touched[name] || String(value).trim().length > 0) {
        updated[name] = validateField(name, value, nextForm);
      }

      if (
        name === "countryCode" &&
        (touched.phone || nextForm.phone.trim().length > 0)
      ) {
        updated.phone = validateField("phone", nextForm.phone, nextForm);
      }

      return updated;
    });

    if (String(value).trim().length > 0) {
      setTouched((previous) => ({ ...previous, [name]: true }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;

    setActiveField(null);

    setTouched((previous) => ({
      ...previous,
      [name]: true,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: validateField(name, value, formData),
    }));
  };

  const handleCountrySelect = (country) => {
    const nextForm = {
      ...formData,
      countryCode: country.code,
    };

    setSelectedIso(country.iso);
    setFormData(nextForm);
    setIsCountryOpen(false);
    setCountrySearch("");
    setSubmitStatus(null);
    setTouched((previous) => ({ ...previous, countryCode: true }));

    setErrors((previous) => {
      const updated = {
        ...previous,
        countryCode: validateField("countryCode", country.code, nextForm),
      };

      if (touched.phone || nextForm.phone.trim().length > 0) {
        updated.phone = validateField("phone", nextForm.phone, nextForm);
      }

      return updated;
    });

    fieldRefs.current.phone?.focus();
  };

  const handleToggleCountryDropdown = () => {
    setIsCountryOpen((previous) => {
      const next = !previous;
      if (next) {
        setActiveField("countryCode");
        setTimeout(() => {
          countrySearchRef.current?.focus();
        }, 10);
      } else {
        setCountrySearch("");
        setActiveField(null);
      }
      return next;
    });
  };

  const validateForm = () => {
    const newErrors = {};

    FIELD_NAMES.forEach((field) => {
      const error = validateField(field, formData[field], formData);

      if (error) {
        newErrors[field] = error;
      }
    });

    setErrors(newErrors);
    setTouched(Object.fromEntries(FIELD_NAMES.map((field) => [field, true])));

    const firstInvalidField = FIELD_NAMES.find((field) => newErrors[field]);
    if (firstInvalidField) {
      setSubmitStatus({
        type: "error",
        message: "Please provide complete, valid details in every required field before submitting.",
      });

      requestAnimationFrame(() => {
        fieldRefs.current[firstInvalidField]?.focus();
      });
    }

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitStatus(null);

    if (!validateForm()) return;

    const phoneValidation = validatePhoneWithCountry(
      formData.countryCode,
      formData.phone
    );
    const submittedSummary = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      countryCode: formData.countryCode.trim(),
      phone: phoneValidation.digits,
      fullPhone: phoneValidation.fullPhone,
      message: formData.message.trim(),
    };

    setIsSubmitting(true);

    try {
      const result = await submitContactForm(submittedSummary);

      setIsResetting(true);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => {
        setIsResetting(false);
      }, 550);

      setFormData(initialForm);
      setSelectedIso("IN");
      setIsCountryOpen(false);
      setCountrySearch("");
      setErrors({});
      setTouched({});
      setActiveField(null);

      setSubmitStatus({
        type: "success",
        message:
          result.message ||
          "Your enquiry has been submitted successfully! One of our team members will connect with you soon.",
      });

      setSuccessModal({
        name: submittedSummary.name,
        email: submittedSummary.email,
        fullPhone: submittedSummary.fullPhone,
        referenceId: result.data?._id ? String(result.data._id).slice(-8).toUpperCase() : "SDW-NEW",
        userConfirmationSent: Boolean(result.data?.userConfirmationSent),
      });
    } catch (error) {
      if (error.fieldErrors) {
        setErrors((previous) => ({
          ...previous,
          ...error.fieldErrors,
        }));

        setTouched(Object.fromEntries(FIELD_NAMES.map((field) => [field, true])));

        const firstInvalidField = FIELD_NAMES.find(
          (field) => error.fieldErrors[field]
        );
        if (firstInvalidField) {
          requestAnimationFrame(() => {
            fieldRefs.current[firstInvalidField]?.focus();
          });
        }
      }

      setSubmitStatus({
        type: "error",
        message:
          error.message ||
          "Something went wrong. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isPhoneCombinedValid = () => {
    const codeError = validateField("countryCode", formData.countryCode, formData);
    const phoneError = validateField("phone", formData.phone, formData);
    return !codeError && !phoneError && formData.phone.trim().length > 0;
  };

  const isFieldValid = (field) => {
    if (field === "phone") return isPhoneCombinedValid();
    if (!String(formData[field] ?? "").trim()) return false;
    return !validateField(field, formData[field], formData);
  };

  const getFieldClass = (field) => {
    const classes = ["contact-field"];

    if (field === "phone" || field === "message") {
      classes.push("contact-field-full");
    }

    if (field === "phone" && isCountryOpen) {
      classes.push("is-dropdown-open");
    }

    if (
      activeField === field ||
      (field === "phone" && (activeField === "countryCode" || isCountryOpen))
    ) {
      classes.push("is-active");
    }

    if (String(formData[field] ?? "").length > 0) {
      classes.push("has-value");
    }

    const phoneErrored =
      field === "phone" &&
      ((errors.phone && touched.phone) ||
        (errors.countryCode && touched.countryCode));

    if (phoneErrored || (errors[field] && touched[field])) {
      classes.push("has-error");
    } else if (
      isFieldValid(field) &&
      (touched[field] || String(formData[field] ?? "").trim().length > 0)
    ) {
      classes.push("has-success");
    }

    return classes.join(" ");
  };

  const phoneErrorMessage =
    (touched.countryCode && errors.countryCode) ||
    (touched.phone && errors.phone) ||
    "";

  return (
    <section
      className="contact-form-section"
      id="contact-form"
      ref={sectionRef}
    >
      {/* Background fireflies */}
      <Fireflies count={18} variant="founders" />

      {/* Ambient decorative lighting */}
      <div className="contact-form-ambient contact-form-ambient-one" />
      <div className="contact-form-ambient contact-form-ambient-two" />

      <div className="contact-form-container">
        <div className="contact-form-heading">
          <div className="contact-form-eyebrow">
            <span className="contact-form-eyebrow-dot" aria-hidden="true" />
            <span>02 / YOUR MESSAGE</span>
          </div>

          <h2>
            Tell Us About
            <br />
            <em>Your Project.</em>
          </h2>

          <p>
            Every meaningful collaboration starts with
            understanding. Share your idea, requirements,
            or challenge with us.
          </p>

          <div className="contact-form-note">
            <span className="contact-form-note-mark">
              <span className="brand-mark-s">S</span>
              <span className="brand-mark-dev">-Dev</span>
              <span className="brand-mark-works">Works</span>
            </span>
            <span>
              A LITTLE ABOUT YOUR IDEA.
              <br />
              A LOT OF POSSIBILITIES AHEAD.
            </span>
          </div>
        </div>

        <div className={`contact-form-card ${isResetting ? "is-resetting" : ""}`}>
          <div className="contact-form-card-top">
            <span>PROJECT ENQUIRY</span>
            <span>ALL FIELDS MARKED * ARE REQUIRED</span>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="contact-input-grid">
              {/* NAME */}
              <div className={getFieldClass("name")}>
                <div className="contact-label-row">
                  <label htmlFor="contact-name">
                    Full Name <span>*</span>
                  </label>
                  {isFieldValid("name") && (
                    <span className="contact-valid-badge">
                      <FiCheckCircle aria-hidden="true" /> Valid
                    </span>
                  )}
                </div>

                <input
                  id="contact-name"
                  ref={(element) => {
                    fieldRefs.current.name = element;
                  }}
                  type="text"
                  name="name"
                  placeholder="Your full name"
                  value={formData.name}
                  onChange={handleChange}
                  onFocus={() => setActiveField("name")}
                  onBlur={handleBlur}
                  maxLength={100}
                  autoComplete="name"
                  required
                  aria-invalid={Boolean(errors.name && touched.name)}
                  aria-describedby={
                    errors.name ? "contact-name-error" : undefined
                  }
                />

                {errors.name && touched.name && (
                  <span
                    className="contact-field-error"
                    id="contact-name-error"
                  >
                    <FiAlertCircle aria-hidden="true" /> {errors.name}
                  </span>
                )}
              </div>

              {/* EMAIL */}
              <div className={getFieldClass("email")}>
                <div className="contact-label-row">
                  <label htmlFor="contact-email">
                    Email Address <span>*</span>
                  </label>
                  {isFieldValid("email") && (
                    <span className="contact-valid-badge">
                      <FiCheckCircle aria-hidden="true" /> Valid
                    </span>
                  )}
                </div>

                <input
                  id="contact-email"
                  ref={(element) => {
                    fieldRefs.current.email = element;
                  }}
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  onFocus={() => setActiveField("email")}
                  onBlur={handleBlur}
                  maxLength={254}
                  autoComplete="email"
                  inputMode="email"
                  required
                  aria-invalid={Boolean(errors.email && touched.email)}
                  aria-describedby={
                    errors.email ? "contact-email-error" : undefined
                  }
                />

                {errors.email && touched.email && (
                  <span
                    className="contact-field-error"
                    id="contact-email-error"
                  >
                    <FiAlertCircle aria-hidden="true" /> {errors.email}
                  </span>
                )}
              </div>

              {/* COUNTRY CODE + PHONE */}
              <div className={getFieldClass("phone")}>
                <div className="contact-label-row">
                  <label htmlFor="contact-phone">
                    Phone Number <span className="optional-label">(Optional)</span>
                  </label>
                  {isPhoneCombinedValid() && (
                    <span className="contact-valid-badge">
                      <FiCheckCircle aria-hidden="true" /> Valid ({selectedCountry.iso})
                    </span>
                  )}
                </div>

                <div className="contact-phone-wrap" ref={countryPickerRef}>
                  <div className="contact-phone-group">
                    <button
                      type="button"
                      id="contact-country-code"
                      ref={(element) => {
                        fieldRefs.current.countryCode = element;
                      }}
                      className={`contact-country-trigger ${isCountryOpen ? "is-open" : ""}`}
                      onClick={handleToggleCountryDropdown}
                      onFocus={() => setActiveField("countryCode")}
                      aria-haspopup="listbox"
                      aria-expanded={isCountryOpen}
                      aria-label={`Selected country ${selectedCountry.name} (${selectedCountry.code})`}
                    >
                      <CountryFlag iso={selectedCountry.iso} />
                      <span className="contact-country-dial">{selectedCountry.code}</span>
                      <FiChevronDown className="contact-country-chevron" aria-hidden="true" />
                    </button>

                    <input
                      id="contact-phone"
                      ref={(element) => {
                        fieldRefs.current.phone = element;
                      }}
                      type="tel"
                      name="phone"
                      className="contact-phone-input"
                      placeholder={selectedCountry.example}
                      value={formData.phone}
                      onChange={handleChange}
                      onFocus={() => setActiveField("phone")}
                      onBlur={handleBlur}
                      maxLength={20}
                      autoComplete="tel-national"
                      inputMode="tel"
                      aria-invalid={Boolean(phoneErrorMessage)}
                      aria-describedby={
                        phoneErrorMessage ? "contact-phone-error" : undefined
                      }
                    />
                  </div>

                  {isCountryOpen && (
                    <div
                      className="contact-country-dropdown"
                      role="listbox"
                      aria-label="Choose country calling code"
                    >
                      <div className="contact-country-search-box">
                        <FiSearch aria-hidden="true" />
                        <input
                          ref={countrySearchRef}
                          type="text"
                          className="contact-country-search-input"
                          placeholder="Search country or +code"
                          value={countrySearch}
                          onChange={(event) => setCountrySearch(event.target.value)}
                          aria-label="Search country or calling code"
                        />
                      </div>

                      <div className="contact-country-list">
                        {filteredCountries.length > 0 ? (
                          filteredCountries.map((country) => {
                            const isSelected =
                              country.iso === selectedCountry.iso &&
                              country.code === selectedCountry.code;
                            return (
                              <button
                                key={`${country.iso}-${country.code}`}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                className={`contact-country-option ${isSelected ? "is-selected" : ""}`}
                                onClick={() => handleCountrySelect(country)}
                              >
                                <CountryFlag iso={country.iso} />
                                <span className="contact-country-option-name">
                                  {country.name}
                                </span>
                                <span className="contact-country-option-code">
                                  {country.code}
                                </span>
                              </button>
                            );
                          })
                        ) : (
                          <div className="contact-country-empty">
                            No matching country found
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {phoneErrorMessage && (
                  <span
                    className="contact-field-error"
                    id="contact-phone-error"
                  >
                    <FiAlertCircle aria-hidden="true" /> {phoneErrorMessage}
                  </span>
                )}
              </div>

              {/* MESSAGE */}
              <div className={getFieldClass("message")}>
                <div className="contact-message-label">
                  <div className="contact-label-row">
                    <label htmlFor="contact-message">
                      Tell Us About Your Project <span>*</span>
                    </label>
                    {isFieldValid("message") && (
                      <span className="contact-valid-badge">
                        <FiCheckCircle aria-hidden="true" /> Valid
                      </span>
                    )}
                  </div>

                  <span className="contact-character-count">
                    {formData.message.length} / {MAX_MESSAGE_LENGTH}
                  </span>
                </div>

                <textarea
                  id="contact-message"
                  ref={(element) => {
                    fieldRefs.current.message = element;
                  }}
                  name="message"
                  placeholder="Tell us what you have in mind..."
                  value={formData.message}
                  onChange={handleChange}
                  onFocus={() => setActiveField("message")}
                  onBlur={handleBlur}
                  minLength={5}
                  maxLength={MAX_MESSAGE_LENGTH}
                  rows={5}
                  required
                  aria-invalid={Boolean(errors.message && touched.message)}
                  aria-describedby={
                    errors.message ? "contact-message-error" : undefined
                  }
                />

                {errors.message && touched.message && (
                  <span
                    className="contact-field-error"
                    id="contact-message-error"
                  >
                    <FiAlertCircle aria-hidden="true" /> {errors.message}
                  </span>
                )}
              </div>
            </div>

            {submitStatus && (
              <div
                className={`contact-submit-alert ${submitStatus.type}`}
                role={
                  submitStatus.type === "error" ? "alert" : "status"
                }
                aria-live="polite"
              >
                <span className="contact-alert-symbol">
                  {submitStatus.type === "success" ? "✓" : "!"}
                </span>

                <span>{submitStatus.message}</span>
              </div>
            )}

            <div className="contact-form-submit-row">
              <p>
                Your information will only be used to respond
                to your enquiry.
              </p>

              <button
                type="submit"
                className="contact-submit-button shine-btn"
                disabled={isSubmitting}
              >
                <span>
                  {isSubmitting ? "SENDING..." : "SEND YOUR MESSAGE"}
                </span>

                <span className="contact-submit-arrow">
                  {isSubmitting ? "..." : <FiSend aria-hidden="true" />}
                </span>
              </button>
            </div>
          </form>

          <div className="contact-form-card-bottom">
            <span>STANDARD DEVELOPMENT WORKS</span>
            <span>WE LOOK FORWARD TO HEARING FROM YOU.</span>
          </div>
        </div>
      </div>

      {successModal &&
        createPortal(
          <div
            className="contact-success-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-success-modal-title"
            onClick={() => setSuccessModal(null)}
          >
            <div
              className="contact-success-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="contact-success-close"
                onClick={() => setSuccessModal(null)}
                aria-label="Close confirmation dialog"
              >
                <FiX aria-hidden="true" />
              </button>

              <div className="contact-success-brand">
                <img
                  src={darkLogo}
                  alt="S-DevWorks"
                  className="contact-success-logo contact-success-logo-dark"
                />
                <img
                  src={lightLogo}
                  alt="S-DevWorks"
                  className="contact-success-logo contact-success-logo-light"
                />
              </div>

              <div className="contact-success-icon-wrap" aria-hidden="true">
                <svg className="contact-success-svg" viewBox="0 0 80 80">
                  <circle className="contact-success-ring" cx="40" cy="40" r="34" />
                  <path className="contact-success-check" d="M25 41 L35 51 L56 30" />
                </svg>
              </div>

              <span className="contact-success-pill">ENQUIRY CONFIRMED</span>

              <h3 id="contact-success-modal-title">
                Successfully Submitted!
              </h3>

              <p className="contact-success-copy">
                Thank you, <strong>{successModal.name}</strong>. Your enquiry has been
                received, and one of our team members will connect with you soon
                (within <strong>1 to 3 business working days</strong>).
              </p>

              <div className="contact-success-summary">
                <div>
                  <span>REFERENCE ID</span>
                  <strong>{successModal.referenceId}</strong>
                </div>
                <div>
                  <span>CONFIRMATION SENT TO</span>
                  <strong>{successModal.email}</strong>
                </div>
                <div>
                  <span>PHONE</span>
                  <strong>{successModal.fullPhone || "Not provided"}</strong>
                </div>
              </div>

              <button
                type="button"
                className="contact-success-done-btn shine-btn"
                onClick={() => setSuccessModal(null)}
              >
                Done &amp; Return to Page
              </button>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}

export default ContactForm;
