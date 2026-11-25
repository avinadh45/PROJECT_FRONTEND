
export interface RegisterFormValues {
  name: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
}

export type RegisterFormErrors = Partial<Record<keyof RegisterFormValues, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)/;

export const validateRegister = (values: RegisterFormValues): RegisterFormErrors => {
  const errors: RegisterFormErrors = {};

  const name = values.name.trim();
  const email = values.email.trim();
  const phoneNumber = values.phoneNumber.trim();

  if (!name) errors.name = "Full name is required";
  else if (name.length < 3) errors.name = "Name must contain atleast 3 characters";

  if (!email) errors.email = "Email is required";
  else if (!EMAIL_REGEX.test(email)) errors.email = "Invalid email format";

  if (!phoneNumber) errors.phoneNumber = "Phone number is required";
  else if (!PHONE_REGEX.test(phoneNumber)) errors.phoneNumber = "Phone number must be a valid 10-digit number";

  if (!values.password) errors.password = "Password is required";
  else if (values.password.length < 6) errors.password = "Password must contain atleast 6 characters";
  else if (!PASSWORD_REGEX.test(values.password)) {
    errors.password = "Password must contain uppercase, lowercase and number";
  }

  if (!values.confirmPassword) errors.confirmPassword = "Confirm password is required";
  else if (values.password !== values.confirmPassword) errors.confirmPassword = "Passwords do not match";

  return errors;
};
