import { NextResponse } from 'next/server';
import axios from 'axios';
import { env } from '@/env';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get('walletAddress');

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'Wallet address is required' },
        { status: 400 }
      );
    }

    const url = `${env.NEXT_PUBLIC_LLM_BASE_URL}/user/sign-message?walletAddress=${encodeURIComponent(walletAddress)}`;
    //console.log('Fetching sign message from:', url);

    const messageResponse = await axios.get(url, {
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    });

    const message: string = messageResponse.data.msg;

    return NextResponse.json({ msg: message });
  } catch (error) {
    console.error('Error fetching sign message:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}