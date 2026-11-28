import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';

const DATA_DIR = path.join(process.cwd(), 'data');
const SUBSCRIBERS_FILE = path.join(DATA_DIR, 'subscribers.json');

interface Subscriber {
  email: string;
  name?: string;
  city?: string;
  subscribedAt: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const name = body.name ? String(body.name).trim().slice(0, 60) : undefined;
    const city = body.city ? String(body.city).trim().slice(0, 60) : undefined;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    const existing: Subscriber[] = fs.existsSync(SUBSCRIBERS_FILE)
      ? JSON.parse(fs.readFileSync(SUBSCRIBERS_FILE, 'utf-8'))
      : [];

    if (existing.some((s) => s.email === email)) {
      return NextResponse.json({
        ok: true,
        alreadySubscribed: true,
        message: 'You are already on the Nayapur Physical Edition dispatch list.',
      });
    }

    existing.push({
      email,
      name,
      city,
      subscribedAt: new Date().toISOString(),
    });

    fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(existing, null, 2));

    return NextResponse.json({
      ok: true,
      alreadySubscribed: false,
      message:
        'Thank you! You are registered for the Physical Edition launch notification.',
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to process your request right now.' },
      { status: 500 }
    );
  }
}
