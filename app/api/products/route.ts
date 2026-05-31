// app/api/products/route.ts
// HTTP API: GET /api/products?page=1&pageSize=8&cat=phone&q=苹果

import { NextResponse } from 'next/server';
import { getAllProducts } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const result = await getAllProducts({
    page: Number(searchParams.get('page')) || 1,
    pageSize: Number(searchParams.get('pageSize')) || 8,
    category: searchParams.get('cat'),
    keyword: searchParams.get('q'),
  });

  return NextResponse.json(result);
}
