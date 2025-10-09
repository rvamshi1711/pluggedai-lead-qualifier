"use client";

import React, { useState, useMemo, useEffect } from "react";

interface InputFieldProps {
  name: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  align?: string;
  hasError?: boolean;
  onBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
}
const InputField = ({
  name,
  placeholder,
  value,
  onChange,
  type = "text",
  align = "text-center",
  hasError,
  onBlur,
}: InputFieldProps) => (
  <div className="relative w-full h-full">
    <input
      type={type}
      name={name}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      className={`w-full h-full bg-transparent text-white placeholder-gray-500 focus:outline-none px-6 ${align}`}
      required
      autoComplete="off"
    />
    <span
      className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 transition-all duration-300 ${
        hasError
          ? "w-full bg-red-500"
          : "w-0 group-focus-within:w-full bg-purple-500"
      }`}
    ></span>
  </div>
);

interface FormData {
  name: string;
  phone: string;
  email: string;
  message: string;
}
interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
}
interface TouchedFields {
  name: boolean;
  phone: boolean;
  email: boolean;
  message: boolean;
}

const PHRASES = [
  "help accelerate development.",
  "solve production issues.",
  "design a new system architecture.",
  "optimize a database query.",
];
const TYPING_SPEED = 100;
const DELETING_SPEED = 50;
const PAUSE_DURATION = 1500;

const ContactForm = () => {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    phone: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [isTouched, setIsTouched] = useState<TouchedFields>({
    name: false,
    phone: false,
    email: false,
    message: false,
  });
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const handleTyping = () => {
      const currentPhrase = PHRASES[phraseIndex];
      const newText = isDeleting
        ? currentPhrase.substring(0, displayedText.length - 1)
        : currentPhrase.substring(0, displayedText.length + 1);
      setDisplayedText(newText);
      if (!isDeleting && newText === currentPhrase) {
        setTimeout(() => setIsDeleting(true), PAUSE_DURATION);
      } else if (isDeleting && newText === "") {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % PHRASES.length);
      }
    };
    const timeout = setTimeout(
      handleTyping,
      isDeleting ? DELETING_SPEED : TYPING_SPEED
    );
    return () => clearTimeout(timeout);
  }, [displayedText, isDeleting, phraseIndex]);

  useEffect(() => {
    const newErrors: FormErrors = {};
    if (isTouched.name && !formData.name.trim())
      newErrors.name = "Name is required.";
    if (isTouched.phone && !/^[+]?\d{10,}$/.test(formData.phone))
      newErrors.phone = "Please enter a valid 10-digit phone number.";
    if (isTouched.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = "Please enter a valid email address.";
    if (isTouched.message && formData.message.trim().length < 10)
      newErrors.message = "Message must be at least 10 characters.";
    setErrors(newErrors);
  }, [formData, isTouched]);

  const isFormValid = useMemo(
    () =>
      Object.keys(errors).length === 0 &&
      Object.values(isTouched).every((v) => v === true),
    [errors, isTouched]
  );
  const firstError = Object.values(errors)[0];

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name } = e.target;
    setIsTouched((prev) => ({ ...prev, [name]: true }));
  };
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isFormValid) {
      setShowSuccess(true);
      setFormData({ name: "", phone: "", email: "", message: "" });
      setIsTouched({ name: false, phone: false, email: false, message: false });
    }
  };
  const fullPlaceholder = `Ask Vamshi to ${displayedText}`;

  return (
    <div className="w-full max-w-3xl bg-[#1a1a1a] text-white rounded-2xl shadow-2xl shadow-purple-900/20 flex flex-col overflow-hidden border border-gray-800 mb-12 relative">
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-6 p-8">
          <InputField
            name="name"
            placeholder="Name"
            align="text-left"
            value={formData.name}
            onChange={handleChange}
            hasError={!!errors.name}
            onBlur={handleBlur}
          />
          <InputField
            name="phone"
            placeholder="Phone"
            type="tel"
            align="text-left"
            value={formData.phone}
            onChange={handleChange}
            hasError={!!errors.phone}
            onBlur={handleBlur}
          />
          <InputField
            name="email"
            placeholder="Email"
            type="email"
            align="text-left"
            value={formData.email}
            onChange={handleChange}
            hasError={!!errors.email}
            onBlur={handleBlur}
          />
          <textarea
            name="message"
            placeholder={fullPlaceholder}
            value={formData.message}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`w-full h-32 bg-transparent text-white placeholder-gray-500 focus:outline-none resize-none text-left p-4 rounded-xl border border-gray-700 ${
              errors.message ? "border-red-500" : ""
            }`}
            required
          />
        </div>
        <div className="transition-all duration-500 ease-in-out overflow-hidden h-20">
          <div className="w-full border-t border-gray-700"></div>
          <div className="h-full w-full relative">
            <div
              className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                firstError && !isFormValid ? "opacity-100" : "opacity-0"
              }`}
            >
              <p className="text-red-400 text-center">{firstError || ""}</p>
            </div>
            <div
              className={`absolute inset-0 transition-opacity duration-300 ${
                isFormValid ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              <button
                type="submit"
                className="w-full h-full font-semibold text-lg bg-purple-600 hover:bg-purple-700"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      </form>
      <div
        className={`absolute bottom-10 left-1/2 -translate-x-1/2 bg-green-500 text-white py-2 px-6 rounded-lg transition-all duration-500 ${
          showSuccess ? "opacity-100" : "opacity-0"
        }`}
      >
        Message Sent!
      </div>
    </div>
  );
};

export default ContactForm;
