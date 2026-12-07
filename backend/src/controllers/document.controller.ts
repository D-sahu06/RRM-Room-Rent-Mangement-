import { Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { DocumentModel } from '../models/Document';
import { Tenant } from '../models/Tenant';
import { AuthRequest } from '../middleware/auth.middleware';

export const getDocuments = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const role = req.user?.role;
    let query: any = {};

    if (role === 'tenant') {
      const tenant = await Tenant.findOne({ userId: req.user?._id });
      if (!tenant) {
        res.status(200).json({ success: true, data: [] });
        return;
      }
      query.tenantId = tenant._id;
    } else if (role === 'owner') {
      query.ownerId = req.user?._id;
    }

    const docs = await DocumentModel.find(query)
      .populate('tenantId', 'fullName mobileNumber')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: docs });
  } catch (error) {
    next(error);
  }
};

export const createDocument = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const role = req.user?.role;
    let tenantId = req.body.tenantId;
    let ownerId = req.user?._id;

    if (role === 'tenant') {
      const tenant = await Tenant.findOne({ userId: req.user?._id });
      if (!tenant) {
        res.status(400).json({ success: false, message: 'Tenant record not found' });
        return;
      }
      tenantId = tenant._id;
      ownerId = tenant.ownerId;
    } else {
      if (!tenantId) {
        res.status(400).json({ success: false, message: 'tenantId is required' });
        return;
      }
    }

    let filePath = req.body.filePath;
    let fileName = req.body.fileName;
    let fileSize = req.body.fileSize ? Number(req.body.fileSize) : 1024;
    let mimeType = req.body.mimeType || 'application/octet-stream';

    // If an image or file was uploaded via multipart/form-data
    if (req.file) {
      filePath = `/uploads/public/documents/${req.file.filename}`;
      fileName = req.file.originalname;
      fileSize = req.file.size;
      mimeType = req.file.mimetype;
    }

    if (!filePath) {
      res.status(400).json({ success: false, message: 'Please select an image or document file to upload.' });
      return;
    }

    const doc = await DocumentModel.create({
      tenantId,
      ownerId,
      documentType: req.body.documentType || 'other',
      title: req.body.title || 'Document',
      documentNumber: req.body.documentNumber || '',
      filePath,
      fileName: fileName || 'document.png',
      fileSize,
      mimeType,
      status: role === 'owner' || role === 'superadmin' ? 'verified' : 'pending'
    });

    res.status(201).json({ success: true, message: 'Document uploaded successfully', data: doc });
  } catch (error) {
    next(error);
  }
};

export const deleteDocument = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const doc = await DocumentModel.findById(id);

    if (!doc) {
      res.status(404).json({ success: false, message: 'Document not found' });
      return;
    }

    const role = req.user?.role;

    if (role === 'tenant') {
      const tenant = await Tenant.findOne({ userId: req.user?._id });
      if (!tenant || doc.tenantId.toString() !== tenant._id.toString()) {
        res.status(403).json({ success: false, message: 'You are not authorized to delete this document' });
        return;
      }

      // If owner has verified the document, tenant cannot delete it
      if (doc.status === 'verified') {
        res.status(403).json({
          success: false,
          message: 'Cannot delete a verified document. This document has already been verified and locked by the owner.'
        });
        return;
      }
    } else if (role === 'owner') {
      if (doc.ownerId.toString() !== req.user?._id.toString()) {
        res.status(403).json({ success: false, message: 'Access denied' });
        return;
      }
    } else if (role !== 'superadmin') {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    // Try to remove file from disk
    if (doc.filePath && doc.filePath.includes('/uploads/')) {
      const relativePart = doc.filePath.replace(/^\/uploads\/(public\/)?/, '');
      const fullPath = path.join(__dirname, '../../uploads/public', relativePart);
      if (fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch (e) {
          console.error('Failed to unlink document file from disk:', e);
        }
      }
    }

    await DocumentModel.findByIdAndDelete(id);

    res.status(200).json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const verifyDocument = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status, rejectionReason } = req.body;
    const doc = await DocumentModel.findById(req.params.id);

    if (!doc) {
      res.status(404).json({ success: false, message: 'Document not found' });
      return;
    }

    if (req.user?.role !== 'superadmin' && doc.ownerId.toString() !== req.user?._id.toString()) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    if (status) doc.status = status;
    if (rejectionReason !== undefined) doc.rejectionReason = rejectionReason;
    if (status === 'verified') {
      doc.verifiedBy = req.user?._id;
      doc.verifiedAt = new Date();
    }

    await doc.save();
    res.status(200).json({ success: true, message: 'Document verification updated', data: doc });
  } catch (error) {
    next(error);
  }
};
