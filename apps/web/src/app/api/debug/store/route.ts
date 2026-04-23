/**
 * Debug endpoint: Show what's in the user store
 * Only for development, remove before production
 */

import { NextResponse } from 'next/server';
import { getAllUsers } from '../../auth/store-file';

export async function GET() {
  try {
    const users = getAllUsers();
    console.log(`[Debug] Store contains ${users.length} users`);
    users.forEach((u: any) => {
      console.log(`[Debug] User: ${u.email}`);
    });

    return NextResponse.json(
      {
        message: 'Debug info',
        userCount: users.length,
        users: users,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
