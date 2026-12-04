import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/connectDB';
import Blog from '@/app/models/Blog';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const auth = await authenticate(request);
    if (!auth) {
      return NextResponse.json(
        { success: false, message: 'Please sign in to submit a blog.' },
        { status: 401 },
      );
    }

    const user = await User.findById(auth.sub).select('name role isActive').lean();
    if (!user?.isActive || user.role !== 'user') {
      return NextResponse.json(
        { success: false, message: 'A member account is required to submit a blog.' },
        { status: 403 },
      );
    }

    const body = await request.json();
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const excerpt = typeof body.excerpt === 'string' ? body.excerpt.trim() : '';
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    const category = typeof body.category === 'string' ? body.category.trim() : '';
    const featuredImage = typeof body.featuredImage === 'string' ? body.featuredImage.trim() : '';
    const slug = (typeof body.slug === 'string' ? body.slug : title)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    if (!title || !excerpt || !content || !category || !featuredImage || !slug) {
      return NextResponse.json(
        { success: false, message: 'Complete all required fields before submitting.' },
        { status: 400 },
      );
    }
    if (title.length > 200 || excerpt.length > 500 || slug.length > 220) {
      return NextResponse.json(
        { success: false, message: 'The title, summary, or URL is too long.' },
        { status: 400 },
      );
    }
    if (await Blog.exists({ slug })) {
      return NextResponse.json(
        { success: false, message: 'That blog URL is already in use. Change the title and try again.' },
        { status: 409 },
      );
    }

    const tags = Array.isArray(body.tags)
      ? body.tags.filter((tag: unknown): tag is string => typeof tag === 'string').slice(0, 12)
      : [];
    const blog = await Blog.create({
      title,
      slug,
      excerpt,
      content,
      featuredImage,
      category,
      tags,
      author: user.name || 'WEBCRAFTR member',
      createdBy: user._id,
      status: 'draft',
      isFeatured: false,
    });

    return NextResponse.json(
      { success: true, message: 'Your blog was submitted for admin review.', data: { id: String(blog._id) } },
      { status: 201 },
    );
  } catch (error) {
    console.error('PROFILE BLOG SUBMISSION ERROR:', error);
    return NextResponse.json(
      { success: false, message: 'Could not submit your blog.' },
      { status: 500 },
    );
  }
}
