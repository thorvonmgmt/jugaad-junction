import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const file = path.join(process.cwd(), 'data', 'match-history.json');
    if (!fs.existsSync(file)) {
      return NextResponse.json({ matches: [] });
    }
    const matches = JSON.parse(fs.readFileSync(file, 'utf-8'));
    return NextResponse.json({ matches });
  } catch {
    return NextResponse.json({ matches: [] });
  }
}
