"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { db } from "./firebase";
import { collection, addDoc } from "firebase/firestore";
import { stringify } from "querystring";

// --- SVG ICONS ---
const ArrowRightIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12,5 19,12 12,19" />
  </svg>
);

// --- COMPONENTS ---

const HeroSection = () => {
  const handleContactClick = (e) => {
    e.preventDefault();
    document.getElementById("contact-form")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <section className="pt-8 pb-0 text-center">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-slate-900 dark:text-white mb-6 leading-tight animate-fade-in-up">
          Get{" "}
          <span className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-transparent bg-clip-text animate-gradient">
            AI integrated solutions
          </span>{" "}
          for your business
        </h1>
        <p
          className="max-w-2xl mx-auto text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-12 animate-fade-in-up"
          style={{ animationDelay: "0.2s" }}
        >
          Leverage the power of AI to drive growth, efficiency, and innovation.
        </p>
        <div
          className="flex justify-center gap-4 animate-fade-in-up"
          style={{ animationDelay: "0.4s" }}
        >
          <button
            onClick={handleContactClick}
            className="bg-blue-500 text-white font-semibold py-3 px-8 rounded-full hover:bg-blue-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-blue-500/50 flex items-center gap-2"
          >
            Contact Us <ArrowRightIcon />
          </button>
        </div>
      </div>
    </section>
  );
};

const StatsSection = () => {
  const stats = [
    { number: "50+", label: "Projects Completed" },
    { number: "99%", label: "Client Satisfaction" },
    { number: "10+", label: "Years of Experience" },
    { number: "24/7", label: "Support" },
  ];

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto text-center">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className="animate-fade-in-up"
              style={{ animationDelay: `${0.6 + index * 0.1}s` }}
            >
              <div className="text-4xl font-extrabold text-slate-900 dark:text-white mb-2">
                {stat.number}
              </div>
              <div className="text-base text-slate-500 dark:text-slate-400">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const FormInput = ({
  label,
  name,
  type,
  value,
  onChange,
  error,
  placeholder,
}) => (
  <div>
    <label className="font-semibold text-slate-800 dark:text-slate-200 block mb-2">
      {label}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full p-3 bg-slate-50 dark:bg-slate-900 border ${
        error ? "border-red-500" : "border-slate-200 dark:border-slate-700"
      } rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 transition text-slate-900 dark:text-white`}
    />

    {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
  </div>
);

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    let tempErrors = {};
    if (!formData.name) tempErrors.name = "Name is required.";
    if (!formData.email) tempErrors.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      tempErrors.email = "Email is invalid.";
    if (!formData.message) tempErrors.message = "Message is required.";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validate()) {
      setIsSubmitting(true);
      try {
        console.log("Try1");
        // 1. Qualify the lead using our new API route
        const response = await fetch("/api/qualify-lead", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: formData.message,
            email: formData.email,
            name: formData.name,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to qualify lead");
        }

        const qualification = await response.json();

        // 2. Save the combined data to Firestore
        await addDoc(collection(db, "leadDetails"), {
          ...formData,
          ...qualification,
          submittedAt: new Date(),
        });

        setIsSubmitted(true);
        setFormData({ name: "", phone: "", email: "", message: "" });
        setTimeout(() => setIsSubmitted(false), 5000); // Reset submitted state after 5s
      } catch (error) {
        console.error("Error adding document: ", error);
        // You might want to show an error message to the user here
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <section id="contact-form" className="py-20 bg-black">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-4">
            Contact Us
          </h2>
          <p className="text-lg text-slate-400 mb-12">
            Have a question or want to work together? Leave your details and
            we'll get back to you.
          </p>
        </div>
        <div className="max-w-2xl mx-auto">
          {isSubmitted ? (
            <div className="text-center p-8 bg-green-500/10 text-green-700 dark:text-green-400 rounded-2xl">
              <h3 className="text-2xl font-bold text-green-800 dark:text-green-300">
                Thank you!
              </h3>
              <p>
                Your message has been sent successfully. We'll be in touch soon.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-6 bg-black p-8 rounded-2xl shadow-lg border border-slate-200/20 dark:border-slate-800/20"
            >
              <FormInput
                label="Name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
                placeholder="John Doe"
              />
              <FormInput
                label="Phone (Optional)"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                error={errors.phone}
                placeholder="+1 (555) 123-4567"
              />
              <FormInput
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                placeholder="you@example.com"
              />
              <div>
                <label className="font-semibold text-slate-800 dark:text-slate-200 block mb-2">
                  Message
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Tell us about your project, goals, and how we can help."
                  className={`w-full p-3 bg-slate-50 dark:bg-slate-900 border ${
                    errors.message
                      ? "border-red-500"
                      : "border-slate-200 dark:border-slate-700"
                  } rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 transition text-slate-900 dark:text-white`}
                />
                {errors.message && (
                  <p className="text-red-500 text-sm mt-1">{errors.message}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 px-6 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 transition disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Submitting...
                  </>
                ) : (
                  "Send Message"
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

// --- MAIN APP COMPONENT ---
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <ContactForm />

      <style jsx global>{`
        @keyframes gradient {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 5s ease infinite;
        }

        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </>
  );
}
