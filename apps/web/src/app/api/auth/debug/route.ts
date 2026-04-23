/**
 * Debug endpoint - List all stored users (dev only)
 * This helps verify that signup data is being stored correctly
 */

import { NextRequest, NextResponse } from 'next/server';
import { getAllUsers } from '../store-file';

export async function GET(request: NextRequest) {
  // This is a debug endpoint - shows all stored users
  // In production, remove this endpoint
  
  try {
    const allUsers = getAllUsers();

    return NextResponse.json(
      {
        message: `Debug: Found ${allUsers.length} user(s)`,
        users: allUsers,
        note: 'This is a development debug endpoint only',
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[Auth Debug] Error:', error);
    return NextResponse.json(
      { error: { message: 'Debug endpoint error' } },
      { status: 500 }
    );
  }
}
