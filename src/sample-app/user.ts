export type UserRole = "standard" | "admin";

export interface ExistingUser {
  id: string;
  email: string;
}

export interface RegisterUserInput {
  email: string;
  password: string;
  role?: UserRole;
}

export interface RegisteredUser {
  id: string;
  email: string;
  role: UserRole;
}

export class RegistrationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistrationError";
  }
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function registerUser(
  input: RegisterUserInput,
  existingUsers: ExistingUser[]
): RegisteredUser {
  const email = input.email.trim().toLowerCase();

  if (!emailPattern.test(email)) {
    throw new RegistrationError("Email must be valid.");
  }

  if (input.password.length < 12) {
    throw new RegistrationError("Password must be at least 12 characters.");
  }

  if (!/[A-Z]/.test(input.password) || !/[0-9]/.test(input.password)) {
    throw new RegistrationError("Password must include an uppercase letter and a number.");
  }

  const duplicate = existingUsers.some((user) => user.email.toLowerCase() === email);
  if (duplicate) {
    throw new RegistrationError("Email is already registered.");
  }

  return {
    id: `usr_${Buffer.from(email).toString("hex").slice(0, 12)}`,
    email,
    role: input.role ?? "standard"
  };
}
