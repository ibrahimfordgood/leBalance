import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import TransactionModel from '@/lib/models/Transaction';
import SettingsModel from '@/lib/models/Settings';
import type { Transaction, UserSettings } from '@/lib/lebalance/types';

interface SyncRequestBody {
  deviceId: string;
  transactions: Transaction[];
  deletedIds: string[];
  settings: UserSettings;
}

// POST /api/sync — push local state for this device, pull back the merged server state
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body: SyncRequestBody = await request.json();
    const { deviceId, transactions, deletedIds, settings } = body;

    if (!deviceId) {
      return NextResponse.json({ error: 'deviceId is required' }, { status: 400 });
    }

    if (Array.isArray(transactions) && transactions.length > 0) {
      const operations = transactions.map((t) => ({
        updateOne: {
          filter: { id: t.id },
          update: {
            $set: {
              id: t.id,
              deviceId,
              type: t.type,
              amount: t.amount,
              category: t.category,
              note: t.note || '',
              timestamp: t.timestamp,
              createdAt: t.createdAt,
            },
          },
          upsert: true,
        },
      }));
      await TransactionModel.bulkWrite(operations);
    }

    if (Array.isArray(deletedIds) && deletedIds.length > 0) {
      await TransactionModel.deleteMany({ id: { $in: deletedIds }, deviceId });
    }

    if (settings) {
      await SettingsModel.findOneAndUpdate(
        { deviceId },
        {
          $set: {
            deviceId,
            initialBalance: settings.initialBalance,
            onboardingCompleted: settings.onboardingCompleted,
            createdAt: settings.createdAt,
          },
        },
        { upsert: true }
      );
    }

    const [remoteTransactions, remoteSettings] = await Promise.all([
      TransactionModel.find({ deviceId }).sort({ timestamp: -1 }).exec(),
      SettingsModel.findOne({ deviceId }).exec(),
    ]);

    return NextResponse.json({
      transactions: remoteTransactions,
      settings: remoteSettings,
      syncedAt: Date.now(),
    });
  } catch (error) {
    console.error('Error syncing:', error);
    return NextResponse.json({ error: 'Failed to sync' }, { status: 500 });
  }
}
