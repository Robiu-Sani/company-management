export type UserRole = 'user' | 'admin';

export interface IUserAddress {
  street?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

export interface IUserSocialLinks {
  website?: string;
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  github?: string;
  twitter?: string;
}

export interface IUser {
  _id?: string;

  name: string;
  username?: string;

  email?: string;
  phone?: string;

  password: string;

  role: UserRole;

  avatar?: string;
  coverImage?: string;
  bio?: string;

  dateOfBirth?: Date;
  gender?: 'male' | 'female' | 'other' | 'prefer-not-to-say';

  address?: IUserAddress;
  socialLinks?: IUserSocialLinks;

  isActive: boolean;
  isVerified: boolean;
  isEmployee: boolean;
  isEmployeeApproved: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;

  lastLogin?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUserResponse {
  _id: string;
  name: string;
  username?: string;
  email?: string;
  phone?: string;
  role: UserRole;
  avatar?: string;
  coverImage?: string;
  bio?: string;
  address?: IUserAddress;
  socialLinks?: IUserSocialLinks;
  isActive: boolean;
  isVerified: boolean;
  isEmployee: boolean;
  isEmployeeApproved: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  lastLogin?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IRegisterUser {
  name: string;
  email?: string;
  phone?: string;
  password: string;
}

export interface ILoginUser {
  identifier: string;
  password: string;
}

export interface IUpdateUser {
  name?: string;
  username?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  coverImage?: string;
  bio?: string;
  dateOfBirth?: Date;
  gender?: IUser['gender'];
  address?: IUserAddress;
  socialLinks?: IUserSocialLinks;
  isActive?: boolean;
  isVerified?: boolean;
  isEmployee?: boolean;
  isEmployeeApproved?: boolean;
  isEmailVerified?: boolean;
  isPhoneVerified?: boolean;
  role?: UserRole;
}
