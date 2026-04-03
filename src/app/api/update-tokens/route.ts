import { NextResponse } from 'next/server';
import { setAuthCookies } from '@/lib/set-cookies';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { accessToken, refreshToken } = body;

    if (!accessToken || !refreshToken) {
      return NextResponse.json(
        { error: 'Access token and refresh token are required' },
        { status: 400 }
      );
    }

    // Use the existing setAuthCookies function
    await setAuthCookies(accessToken, refreshToken);

    return NextResponse.json({
      success: true,
      message: 'Tokens updated successfully',
    });
  } catch (error) {
    console.error('Error updating tokens:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}