// app/api/categories/route.ts

import { NextResponse } from 'next/server';
import { getAllCategories } from '@/lib/db';

export async function GET() {
  const categories = await getAllCategories();
  return NextResponse.json({ data: categories });
}
