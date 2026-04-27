import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Transaction from '@/lib/models/Transaction';
import type { TransactionType, Category } from '@/lib/lebalance/types';

// GET all transactions
export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') as TransactionType | null;
    const category = searchParams.get('category') as Category | null;
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');
    const searchQuery = searchParams.get('searchQuery');
    const limit = searchParams.get('limit');

    // Build query
    const query: any = {};
    
    if (type) query.type = type;
    if (category) query.category = category;
    if (dateFrom) query.timestamp = { ...query.timestamp, $gte: parseInt(dateFrom) };
    if (dateTo) query.timestamp = { ...query.timestamp, $lte: parseInt(dateTo) };
    
    // Handle search query
    if (searchQuery) {
      const regex = new RegExp(searchQuery, 'i');
      query.$or = [
        { note: regex },
        { category: regex }
      ];
    }

    let transactionsQuery = Transaction.find(query).sort({ timestamp: -1 });
    
    if (limit) {
      transactionsQuery = transactionsQuery.limit(parseInt(limit));
    }

    const transactions = await transactionsQuery.exec();
    
    return NextResponse.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}

// POST new transaction
export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { type, amount, category, note, timestamp } = body;

    // Validate required fields
    if (!type || !amount || !category) {
      return NextResponse.json(
        { error: 'Missing required fields: type, amount, category' },
        { status: 400 }
      );
    }

    // Generate unique ID
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
    const now = Date.now();

    const transaction = new Transaction({
      id,
      type,
      amount: Math.abs(amount),
      category,
      note: note?.trim() || '',
      timestamp: timestamp || now,
      createdAt: now,
    });

    await transaction.save();
    
    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error('Error creating transaction:', error);
    return NextResponse.json(
      { error: 'Failed to create transaction' },
      { status: 500 }
    );
  }
}
