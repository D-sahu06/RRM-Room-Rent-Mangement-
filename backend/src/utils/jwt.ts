import jwt, { SignOptions } from 'jsonwebtoken';
import { ENV } from '../config/env';

export interface JwtPayload {
  userId: string;
  role: string;
  tokenVersion: number;
}

export const generateToken = (payload: JwtPayload, expiresIn?: string | number): string => {
  const options: SignOptions = {
    expiresIn: (expiresIn || ENV.JWT_EXPIRES_IN) as any
  };
  return jwt.sign(payload, ENV.JWT_SECRET, options);
};

export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, ENV.JWT_SECRET) as JwtPayload;
};
