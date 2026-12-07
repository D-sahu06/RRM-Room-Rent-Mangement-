import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { User, IUser } from '../models/User';
import { Tenant } from '../models/Tenant';
import { AuditLog } from '../models/AuditLog';
import { generateToken } from '../utils/jwt';
import { AuthRequest } from '../middleware/auth.middleware';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Email, Username or Phone is required'),
  password: z.string().min(1, 'Password is required'),
  role: z.enum(['superadmin', 'owner', 'tenant'], {
    errorMap: () => ({ message: 'Please select a valid role (Owner, Tenant, or Super Admin)' })
  }),
  rememberMe: z.boolean().optional()
});

const forgotPasswordSchema = z.object({
  identifier: z.string().min(1, 'Email, Username or Phone is required')
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters')
});

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { identifier, password, role, rememberMe } = loginSchema.parse(req.body);
    const cleanId = identifier.trim();

    // Find by email, username, or phone
    const user = await User.findOne({
      $or: [
        { email: cleanId.toLowerCase() },
        { username: cleanId.toLowerCase() },
        { phone: cleanId }
      ]
    }).select('+password');

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your email/username/phone and password.'
      });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your password.'
      });
      return;
    }

    // Role verification against selected role
    if (user.role !== role) {
      const roleDisplayMap: Record<string, string> = {
        owner: 'Property Owner',
        tenant: 'Tenant',
        superadmin: 'Super Admin'
      };
      const requestedRoleDisplay = roleDisplayMap[role] || role;
      const actualRoleDisplay = roleDisplayMap[user.role] || user.role;

      res.status(403).json({
        success: false,
        message: `Account role mismatch. This account is registered as ${actualRoleDisplay}, not ${requestedRoleDisplay}. Please select the ${actualRoleDisplay} tab to sign in.`
      });
      return;
    }

    // Account status verification
    if (user.status !== 'active') {
      let statusMsg = `Your account is ${user.status}. Please contact the property owner or administrator.`;
      if (user.status === 'suspended') {
        statusMsg = 'Your account has been suspended. Please contact the administrator.';
      } else if (user.status === 'inactive') {
        statusMsg = 'Your account is currently inactive. Please contact the administrator or property owner to activate it.';
      } else if (user.status === 'removed') {
        statusMsg = 'Your account access has been revoked or removed.';
      }
      res.status(403).json({
        success: false,
        message: statusMsg
      });
      return;
    }

    // Tenant authorization check
    let tenantData = null;
    if (user.role === 'tenant') {
      const tenant = await Tenant.findOne({ userId: user._id })
        .populate('propertyId', 'name address coverImage')
        .populate('roomId', 'roomNumber floor roomType monthlyRent');

      if (!tenant) {
        res.status(403).json({
          success: false,
          message: 'Tenant account is not authorized or linked to an active tenancy. Please contact your property owner.'
        });
        return;
      }

      if (tenant.occupancyStatus !== 'active') {
        res.status(403).json({
          success: false,
          message: 'Your tenancy record has been marked as vacated or deactivated. Access is denied.'
        });
        return;
      }

      tenantData = tenant;
    }

    const tokenExpiry = rememberMe ? '30d' : '7d';
    const token = generateToken(
      {
        userId: user._id.toString(),
        role: user.role,
        tokenVersion: user.tokenVersion
      },
      tokenExpiry
    );

    // Determine target redirect route
    let redirectPath = '/dashboard';
    if (user.role === 'superadmin') redirectPath = '/admin';
    else if (user.role === 'owner') redirectPath = '/owner';
    else if (user.role === 'tenant') redirectPath = '/tenant';

    // Log to AuditLog
    await AuditLog.create({
      userId: user._id,
      role: user.role,
      action: 'USER_LOGIN',
      entity: 'User',
      recordId: user._id.toString(),
      details: { role: user.role, ip: req.ip, rememberMe },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      redirectPath,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        username: user.username,
        role: user.role,
        status: user.status,
        avatar: user.avatar,
        ownerProfile: user.ownerProfile,
        tenantProfile: user.tenantProfile,
        tenantData
      }
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { identifier } = forgotPasswordSchema.parse(req.body);
    const cleanId = identifier.trim();

    const user = await User.findOne({
      $or: [
        { email: cleanId.toLowerCase() },
        { phone: cleanId },
        { username: cleanId.toLowerCase() }
      ]
    });

    if (user) {
      await AuditLog.create({
        userId: user._id,
        role: user.role,
        action: 'PASSWORD_RESET_REQUESTED',
        entity: 'User',
        recordId: user._id.toString(),
        details: { identifier: cleanId },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }).catch(err => console.error('AuditLog error:', err));
    }

    res.status(200).json({
      success: true,
      message: 'Password reset request recorded. Automated email/SMS dispatch is currently offline. Please contact your Property Owner or Super Admin to reset your password.'
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    let tenantData = null;
    if (req.user.role === 'tenant') {
      const tenant = await Tenant.findOne({ userId: req.user._id })
        .populate('propertyId', 'name address coverImage ownerDisplayName ownerContact')
        .populate('roomId', 'roomNumber floor roomType monthlyRent amenities electricityRatePerUnit meterNumber')
        .populate('ownerId', 'name phone ownerProfile');
      tenantData = tenant;
    }

    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        username: req.user.username,
        role: req.user.role,
        status: req.user.status,
        avatar: req.user.avatar,
        ownerProfile: req.user.ownerProfile,
        tenantProfile: req.user.tenantProfile,
        tenantData
      }
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, { $inc: { tokenVersion: 1 } });
      await AuditLog.create({
        userId: req.user._id,
        role: req.user.role,
        action: 'USER_LOGOUT',
        entity: 'User',
        recordId: req.user._id.toString(),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }).catch(err => console.error('AuditLog error:', err));
    }
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      res.status(400).json({ success: false, message: 'Current password does not match.' });
      return;
    }

    user.password = newPassword;
    user.tokenVersion += 1;
    await user.save();

    const newToken = generateToken({
      userId: user._id.toString(),
      role: user.role,
      tokenVersion: user.tokenVersion
    });

    await AuditLog.create({
      userId: user._id,
      role: user.role,
      action: 'PASSWORD_CHANGED',
      entity: 'User',
      recordId: user._id.toString(),
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
      token: newToken
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { name, email, avatar, ownerProfile, tenantProfile } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    if (name) user.name = name.trim();
    if (email) user.email = email.trim().toLowerCase();
    if (avatar) user.avatar = avatar;

    if (user.role === 'owner' && ownerProfile) {
      user.ownerProfile = {
        ...user.ownerProfile,
        ...ownerProfile,
        upiId: ownerProfile.upiId !== undefined ? ownerProfile.upiId : user.ownerProfile?.upiId,
        upiDisplayName: ownerProfile.upiDisplayName !== undefined ? ownerProfile.upiDisplayName : user.ownerProfile?.upiDisplayName,
        upiQrImage: ownerProfile.upiQrImage !== undefined ? ownerProfile.upiQrImage : user.ownerProfile?.upiQrImage,
        paymentInstructions: ownerProfile.paymentInstructions !== undefined ? ownerProfile.paymentInstructions : user.ownerProfile?.paymentInstructions
      };
    }

    if (user.role === 'tenant' && tenantProfile) {
      user.tenantProfile = {
        ...user.tenantProfile,
        ...tenantProfile
      };
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        ownerProfile: user.ownerProfile,
        tenantProfile: user.tenantProfile
      }
    });
  } catch (error) {
    next(error);
  }
};
