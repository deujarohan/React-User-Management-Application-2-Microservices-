/**
 * components/UserForm.jsx
 * =======================
 * A fully controlled React form component used by both AddUserPage
 * and EditUserPage. It manages all user-data fields, runs client-side
 * validation, and calls an onSubmit callback with the validated data.
 *
 * Props:
 *   initialData  – (object) pre-populated values for edit mode; defaults to empty
 *   onSubmit     – (async fn) called with the form data object on valid submit
 *   submitLabel  – (string) text shown on the submit button
 *   isLoading    – (bool) disables form and shows spinner on submit button
 *   serverError  – (string|null) error message received from the API
 *   serverSuccess– (string|null) success message from the API
 */

import React, { useState, useEffect } from 'react';
import './UserForm.css';

// ── Country list (abbreviated) ────────────────────────────────
const COUNTRIES = [
  'Canada', 'United States', 'United Kingdom', 'Australia',
  'France', 'Germany', 'India', 'Japan', 'Mexico', 'Brazil',
  'Italy', 'Spain', 'Netherlands', 'Sweden', 'Norway', 'Other',
];

// ── Empty form state ──────────────────────────────────────────
const EMPTY_FORM = {
  firstName:   '',
  lastName:    '',
  dateOfBirth: '',
  email:       '',
  phone:       '',
  address1:    '',
  address2:    '',
  city:        '',
  postalCode:  '',
  country:     'Canada',
  notes:       '',
};

// =============================================================
//  VALIDATION
// =============================================================
/**
 * validate(fields)
 * Returns an errors object; empty object means all fields are valid.
 */
const validate = (fields) => {
  const errors = {};

  if (!fields.firstName.trim())
    errors.firstName = 'First name is required';
  else if (fields.firstName.trim().length < 2)
    errors.firstName = 'First name must be at least 2 characters';

  if (!fields.lastName.trim())
    errors.lastName = 'Last name is required';
  else if (fields.lastName.trim().length < 2)
    errors.lastName = 'Last name must be at least 2 characters';

  if (!fields.dateOfBirth)
    errors.dateOfBirth = 'Date of birth is required';
  else {
    const dob = new Date(fields.dateOfBirth);
    const now = new Date();
    if (dob >= now) errors.dateOfBirth = 'Date of birth must be in the past';
  }

  if (!fields.email.trim())
    errors.email = 'Email is required';
  else if (!/^\S+@\S+\.\S+$/.test(fields.email))
    errors.email = 'Enter a valid email address';

  if (!fields.phone.trim())
    errors.phone = 'Phone number is required';

  if (!fields.address1.trim())
    errors.address1 = 'Address line 1 is required';

  if (!fields.city.trim())
    errors.city = 'City is required';

  if (!fields.postalCode.trim())
    errors.postalCode = 'Postal code is required';

  if (!fields.country)
    errors.country = 'Country is required';

  return errors;
};

// =============================================================
//  COMPONENT
// =============================================================
const UserForm = ({
  initialData = {},
  onSubmit,
  submitLabel = 'Save User',
  isLoading = false,
  serverError = null,
  serverSuccess = null,
}) => {
  // ── Form state ──────────────────────────────────────────────
  const [fields, setFields] = useState({ ...EMPTY_FORM, ...initialData });

  // ── Validation errors ───────────────────────────────────────
  const [errors, setErrors] = useState({});

  // ── Whether the user has attempted submission (controls when
  //    to show inline field errors) ──────────────────────────
  const [submitted, setSubmitted] = useState(false);

  // ── Sync initialData when navigating between edit routes ───
  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      // Format dateOfBirth as YYYY-MM-DD for the date input
      const formatted = { ...initialData };
      if (formatted.dateOfBirth) {
        formatted.dateOfBirth = new Date(formatted.dateOfBirth)
          .toISOString()
          .substring(0, 10);
      }
      setFields({ ...EMPTY_FORM, ...formatted });
      setErrors({});
      setSubmitted(false);
    }
  }, [initialData?._id]); // re-run only when the user id changes

  // ── Generic field change handler ────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...fields, [name]: value };
    setFields(updated);

    // Live re-validation once the user has submitted once
    if (submitted) {
      const newErrors = validate(updated);
      setErrors(newErrors);
    }
  };

  // ── Form submission ─────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);

    const validationErrors = validate(fields);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      // Scroll the first error into view
      const firstErrorField = document.querySelector('.form-input.error, .form-select.error, .form-textarea.error');
      firstErrorField?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // All valid – delegate to parent
    await onSubmit(fields);
  };

  // ── Helper: determine CSS class for an input ────────────────
  const inputClass = (field) =>
    `form-input${submitted && errors[field] ? ' error' : ''}`;

  // ── Helper: render inline error message ────────────────────
  const FieldError = ({ field }) =>
    submitted && errors[field] ? (
      <span className="form-error">⚠ {errors[field]}</span>
    ) : null;

  // =============================================================
  //  RENDER
  // =============================================================
  return (
    <form className="user-form" onSubmit={handleSubmit} noValidate>

      {/* ── Server messages ─────────────────────────────────── */}
      {serverSuccess && (
        <div className="alert alert-success mb-lg">
          <span>✓</span> {serverSuccess}
        </div>
      )}
      {serverError && (
        <div className="alert alert-error mb-lg">
          <span>⚠</span> {serverError}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          SECTION 1 – Personal Information
      ══════════════════════════════════════════════════════ */}
      <div className="section-header">
        <span>👤</span> Personal Information
      </div>

      <div className="form-grid-2">
        {/* First Name */}
        <div className="form-group">
          <label className="form-label" htmlFor="firstName">First Name *</label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            className={inputClass('firstName')}
            value={fields.firstName}
            onChange={handleChange}
            placeholder="e.g. Jane"
            autoComplete="given-name"
          />
          <FieldError field="firstName" />
        </div>

        {/* Last Name */}
        <div className="form-group">
          <label className="form-label" htmlFor="lastName">Last Name *</label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            className={inputClass('lastName')}
            value={fields.lastName}
            onChange={handleChange}
            placeholder="e.g. Doe"
            autoComplete="family-name"
          />
          <FieldError field="lastName" />
        </div>
      </div>

      {/* Date of Birth */}
      <div className="form-group">
        <label className="form-label" htmlFor="dateOfBirth">Date of Birth *</label>
        <input
          id="dateOfBirth"
          name="dateOfBirth"
          type="date"
          className={inputClass('dateOfBirth')}
          value={fields.dateOfBirth}
          onChange={handleChange}
          max={new Date().toISOString().substring(0, 10)}
        />
        <FieldError field="dateOfBirth" />
      </div>

      <div className="divider" />

      {/* ══════════════════════════════════════════════════════
          SECTION 2 – Contact Information
      ══════════════════════════════════════════════════════ */}
      <div className="section-header">
        <span>📬</span> Contact Information
      </div>

      <div className="form-grid-2">
        {/* Email */}
        <div className="form-group">
          <label className="form-label" htmlFor="email">Email Address *</label>
          <input
            id="email"
            name="email"
            type="email"
            className={inputClass('email')}
            value={fields.email}
            onChange={handleChange}
            placeholder="jane.doe@example.com"
            autoComplete="email"
          />
          <FieldError field="email" />
        </div>

        {/* Phone */}
        <div className="form-group">
          <label className="form-label" htmlFor="phone">Phone Number *</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            className={inputClass('phone')}
            value={fields.phone}
            onChange={handleChange}
            placeholder="(555) 555-5555"
            autoComplete="tel"
          />
          <FieldError field="phone" />
        </div>
      </div>

      <div className="divider" />

      {/* ══════════════════════════════════════════════════════
          SECTION 3 – Address
      ══════════════════════════════════════════════════════ */}
      <div className="section-header">
        <span>📍</span> Address
      </div>

      {/* Address 1 */}
      <div className="form-group">
        <label className="form-label" htmlFor="address1">Address Line 1 *</label>
        <input
          id="address1"
          name="address1"
          type="text"
          className={inputClass('address1')}
          value={fields.address1}
          onChange={handleChange}
          placeholder="123 Main Street"
          autoComplete="address-line1"
        />
        <FieldError field="address1" />
      </div>

      {/* Address 2 */}
      <div className="form-group">
        <label className="form-label" htmlFor="address2">Address Line 2</label>
        <input
          id="address2"
          name="address2"
          type="text"
          className="form-input"
          value={fields.address2}
          onChange={handleChange}
          placeholder="Apt 4B, Suite 100 (optional)"
          autoComplete="address-line2"
        />
      </div>

      <div className="form-grid-3">
        {/* City */}
        <div className="form-group">
          <label className="form-label" htmlFor="city">City *</label>
          <input
            id="city"
            name="city"
            type="text"
            className={inputClass('city')}
            value={fields.city}
            onChange={handleChange}
            placeholder="Toronto"
            autoComplete="address-level2"
          />
          <FieldError field="city" />
        </div>

        {/* Postal Code */}
        <div className="form-group">
          <label className="form-label" htmlFor="postalCode">Postal Code *</label>
          <input
            id="postalCode"
            name="postalCode"
            type="text"
            className={inputClass('postalCode')}
            value={fields.postalCode}
            onChange={handleChange}
            placeholder="M5V 2T6"
            autoComplete="postal-code"
          />
          <FieldError field="postalCode" />
        </div>

        {/* Country */}
        <div className="form-group">
          <label className="form-label" htmlFor="country">Country *</label>
          <select
            id="country"
            name="country"
            className={`form-select${submitted && errors.country ? ' error' : ''}`}
            value={fields.country}
            onChange={handleChange}
          >
            <option value="">Select country…</option>
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <FieldError field="country" />
        </div>
      </div>

      <div className="divider" />

      {/* ══════════════════════════════════════════════════════
          SECTION 4 – Notes
      ══════════════════════════════════════════════════════ */}
      <div className="section-header">
        <span>📝</span> Notes
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="notes">User Notes</label>
        <textarea
          id="notes"
          name="notes"
          className="form-textarea"
          value={fields.notes}
          onChange={handleChange}
          placeholder="Any additional notes about this user…"
          rows={4}
          maxLength={500}
        />
        <span className="char-count">{fields.notes.length}/500</span>
      </div>

      {/* ── Submit Button ─────────────────────────────────────── */}
      <div className="form-actions">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <span className="btn-spinner" /> Saving…
            </>
          ) : (
            <>
              <span>✓</span> {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default UserForm;
