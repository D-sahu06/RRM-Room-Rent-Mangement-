import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt';
import { User, IUser } from '../models/User';
import { Tenant } from '../models/Tenant';

export interface AuthRequest extends Request {
  user?: IUser & {
    tenantId?: string;
    propertyId?: string;
    roomId?: string;
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
      return;
    }

    const token = authHeader.split(' ')[1];
    let payload: JwtPayload;

    try {
      payload = verifyToken(token);
    } catch (err) {
      res.status(401).json({ success: false, message: 'Invalid or expired session token. Please log in again.' });
      return;
    }

    const user = await User.findById(payload.userId);
    if (!user) {
      res.status(401).json({ success: false, message: 'User account not found.' });
      return;
    }

    if (user.status !== 'active') {
      res.status(403).json({
        success: false,
        message: `Your account is currently ${user.status}. Please contact the property owner or administrator.`
      });
      return;
    }

    // Token version check for instant session revocation
    if (user.tokenVersion !== payload.tokenVersion) {
      res.status(401).json({ success: false, message: 'Session has been invalidated. Please log in again.' });
      return;
    }

    const userObj: any = user;

    // If tenant, verify active tenancy authorization and attach details
    if (user.role === 'tenant') {
      const tenantRecord = await Tenant.findOne({ userId: user._id });
      if (!tenantRecord || tenantRecord.occupancyStatus !== 'active') {
        res.status(403).json({
          success: false,
          message: 'Tenant account authorization has been revoked or vacated by the property owner.'
        });
        return;
      }
      userObj.tenantId = tenantRecord._id.toString();
      userObj.propertyId = tenantRecord.propertyId.toString();
      userObj.roomId = tenantRecord.roomId.toString();
    }

    req.user = userObj;
    next();
  } catch (error) {
    console.error('Auth Middleware Error:', error);
    res.status(500).json({ success: false, message: 'Internal authentication error.' });
  }
};
