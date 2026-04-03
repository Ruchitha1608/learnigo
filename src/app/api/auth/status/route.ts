import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const hasAccessToken = cookieStore.has('accessToken');
    const hasRefreshToken = cookieStore.has('refreshToken');

    return NextResponse.json({
      isAuthenticated: hasAccessToken || hasRefreshToken,
      hasAccessToken,
      hasRefreshToken,
    });
  } catch (error) {
    console.error('Error checking auth status:', error);
    return NextResponse.json(
      { isAuthenticated: false, hasAccessToken: false, hasRefreshToken: false },
      { status: 500 }
    );
  }
}
