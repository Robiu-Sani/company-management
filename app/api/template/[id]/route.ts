import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';

import connectDB from '@/app/lib/connectDB';
import Template from '@/app/models/Template';
import User from '@/app/models/user';

import { authenticate } from '@/app/utils/auth';
import {
  uploadImage,
  deleteImage,
  validateImage,
} from '@/app/utils/uploadImge';

type RouteContext = {
  params: Promise<{ id: string }>;
};

const getAdmin = async (request: NextRequest) => {
  const auth = await authenticate(request);

  if (!auth) {
    return {
      error: NextResponse.json(
        { success: false, message: 'Unauthorized.' },
        { status: 401 },
      ),
    };
  }

  const admin = await User.findById(auth.sub).select('role isActive').lean();

  if (!admin || admin.role !== 'admin' || !admin.isActive) {
    return {
      error: NextResponse.json(
        { success: false, message: 'Admin access required.' },
        { status: 403 },
      ),
    };
  }

  return { auth };
};

const isValidId = (id: string) => mongoose.isValidObjectId(id);

const parseTags = (value: FormDataEntryValue | null): string[] | null => {
  if (value === null) return null;

  if (typeof value !== 'string') {
    throw new Error('Invalid tags.');
  }

  try {
    const parsed = JSON.parse(value);

    if (!Array.isArray(parsed)) {
      throw new Error('Tags must be an array.');
    }

    return parsed
      .filter((tag): tag is string => typeof tag === 'string')
      .map((tag) => tag.trim())
      .filter(Boolean);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return value
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);
    }

    throw error;
  }
};

// ============================================
// GET: GET SINGLE TEMPLATE
// ============================================

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    await connectDB();

    const { id } = await params;

    if (!isValidId(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid template ID.' },
        { status: 400 },
      );
    }

    const template = await Template.findOne({
      _id: id,
      isActive: true,
    }).select('-__v -createdBy');

    if (!template) {
      return NextResponse.json(
        { success: false, message: 'Template not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Template fetched successfully.',
      data: template,
    });
  } catch (error) {
    console.error('GET TEMPLATE ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to fetch template.' },
      { status: 500 },
    );
  }
}

// ============================================
// PATCH: UPDATE TEMPLATE
// ============================================

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  let uploadedPublicId: string | null = null;

  try {
    await connectDB();

    const { id } = await params;

    if (!isValidId(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid template ID.' },
        { status: 400 },
      );
    }

    const { error } = await getAdmin(request);

    if (error) return error;

    const template = await Template.findById(id);

    if (!template) {
      return NextResponse.json(
        { success: false, message: 'Template not found.' },
        { status: 404 },
      );
    }

    const formData = await request.formData();

    const projectNameValue = formData.get('projectName');
    const descriptionValue = formData.get('description');
    const categoryValue = formData.get('category');
    const tagsValue = formData.get('tags');
    const isActiveValue = formData.get('isActive');
    const imageValue = formData.get('image');

    if (projectNameValue !== null) {
      if (typeof projectNameValue !== 'string') {
        return NextResponse.json(
          { success: false, message: 'Invalid project name.' },
          { status: 400 },
        );
      }

      const projectName = projectNameValue.trim();

      if (projectName.length < 2 || projectName.length > 150) {
        return NextResponse.json(
          { success: false, message: 'Invalid project name.' },
          { status: 400 },
        );
      }

      template.projectName = projectName;
    }

    if (descriptionValue !== null) {
      if (typeof descriptionValue !== 'string') {
        return NextResponse.json(
          { success: false, message: 'Invalid description.' },
          { status: 400 },
        );
      }

      const description = descriptionValue.trim();

      if (!description) {
        return NextResponse.json(
          { success: false, message: 'Invalid description.' },
          { status: 400 },
        );
      }

      template.description = description;
    }

    if (categoryValue !== null) {
      if (typeof categoryValue !== 'string') {
        return NextResponse.json(
          { success: false, message: 'Invalid category.' },
          { status: 400 },
        );
      }

      const category = categoryValue.trim();

      if (!category || category.length > 100) {
        return NextResponse.json(
          { success: false, message: 'Invalid category.' },
          { status: 400 },
        );
      }

      template.category = category;
    }

    if (tagsValue !== null) {
      const tags = parseTags(tagsValue);

      if (tags) {
        template.tags = tags;
      }
    }

    if (isActiveValue !== null) {
      if (
        typeof isActiveValue !== 'string' ||
        !['true', 'false'].includes(isActiveValue)
      ) {
        return NextResponse.json(
          { success: false, message: 'Invalid isActive value.' },
          { status: 400 },
        );
      }

      template.isActive = isActiveValue === 'true';
    }

    let oldPublicId: string | null = null;

    if (imageValue !== null) {
      if (!(imageValue instanceof File)) {
        return NextResponse.json(
          { success: false, message: 'Invalid image file.' },
          { status: 400 },
        );
      }

      const imageError = validateImage(imageValue);

      if (imageError) {
        return NextResponse.json(
          { success: false, message: imageError },
          { status: 400 },
        );
      }

      const uploadedImage = await uploadImage(imageValue);

      uploadedPublicId = uploadedImage.publicId;
      oldPublicId = template.image.publicId;

      template.image = {
        url: uploadedImage.url,
        publicId: uploadedImage.publicId,
      };
    }

    try {
      await template.save();
    } catch (saveError) {
      if (uploadedPublicId) {
        try {
          await deleteImage(uploadedPublicId);
        } catch (cleanupError) {
          console.error('NEW IMAGE CLEANUP ERROR:', cleanupError);
        }
      }

      throw saveError;
    }

    // Delete the previous image only after the new document is saved.
    if (oldPublicId) {
      try {
        await deleteImage(oldPublicId);
      } catch (cleanupError) {
        console.error('OLD IMAGE CLEANUP ERROR:', cleanupError);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Template updated successfully.',
      data: template,
    });
  } catch (error) {
    console.error('UPDATE TEMPLATE ERROR:', error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : 'Failed to update template.',
      },
      { status: 500 },
    );
  }
}

// ============================================
// DELETE: DELETE TEMPLATE
// ============================================

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    await connectDB();

    const { id } = await params;

    if (!isValidId(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid template ID.' },
        { status: 400 },
      );
    }

    const { error } = await getAdmin(request);

    if (error) return error;

    const template = await Template.findById(id);

    if (!template) {
      return NextResponse.json(
        { success: false, message: 'Template not found.' },
        { status: 404 },
      );
    }

    // Remove Cloudinary image first.
    await deleteImage(template.image.publicId);

    await Template.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Template deleted successfully.',
    });
  } catch (error) {
    console.error('DELETE TEMPLATE ERROR:', error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : 'Failed to delete template.',
      },
      { status: 500 },
    );
  }
}
