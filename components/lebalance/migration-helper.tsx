'use client';

import * as React from 'react';
import { useTransactionStore } from '@/stores/transaction-store';
import { useMongoTransactionStore } from '@/stores/mongo-transaction-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Database, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';

export function MigrationHelper() {
  const localStore = useTransactionStore();
  const mongoStore = useMongoTransactionStore();
  const [isMigrating, setIsMigrating] = React.useState(false);
  const [migrationStatus, setMigrationStatus] = React.useState<'idle' | 'success' | 'error'>('idle');
  const [migratedCount, setMigratedCount] = React.useState(0);

  const hasLocalData = localStore.transactions.length > 0;
  const hasMongoData = mongoStore.transactions.length > 0;

  const handleMigration = async () => {
    setIsMigrating(true);
    setMigrationStatus('idle');
    setMigratedCount(0);

    try {
      const transactions = localStore.transactions;
      
      // Migrate each transaction
      for (const transaction of transactions) {
        await mongoStore.addTransaction(
          transaction.type,
          transaction.amount,
          transaction.category,
          transaction.note,
          transaction.timestamp
        );
        setMigratedCount(prev => prev + 1);
      }

      // Migrate settings
      mongoStore.setInitialBalance(localStore.settings.initialBalance);
      if (localStore.settings.onboardingCompleted) {
        mongoStore.completeOnboarding();
      }

      setMigrationStatus('success');
    } catch (error) {
      console.error('Migration failed:', error);
      setMigrationStatus('error');
    } finally {
      setIsMigrating(false);
    }
  };

  if (!hasLocalData && !hasMongoData) {
    return null;
  }

  if (hasLocalData && !hasMongoData) {
    return (
      <Card className="mb-6 border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
            <Database className="h-5 w-5" />
            Migrate to MongoDB
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You have {localStore.transactions.length} transactions in local storage. 
              Migrate them to MongoDB for persistent cloud storage and multi-device sync.
            </AlertDescription>
          </Alert>
          
          <Button 
            onClick={handleMigration} 
            disabled={isMigrating}
            className="w-full"
          >
            {isMigrating ? (
              <>
                Migrating... ({migratedCount}/{localStore.transactions.length})
              </>
            ) : (
              <>
                Migrate to MongoDB
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>

          {migrationStatus === 'success' && (
            <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription className="text-green-800 dark:text-green-200">
                Successfully migrated {migratedCount} transactions to MongoDB!
              </AlertDescription>
            </Alert>
          )}

          {migrationStatus === 'error' && (
            <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-red-800 dark:text-red-200">
                Migration failed. Please check your MongoDB connection and try again.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    );
  }

  if (!hasLocalData && hasMongoData) {
    return (
      <Alert className="mb-6 border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
        <CheckCircle className="h-4 w-4" />
        <AlertDescription className="text-green-800 dark:text-green-200">
          ✅ Connected to MongoDB! You have {mongoStore.transactions.length} transactions in the database.
        </AlertDescription>
      </Alert>
    );
  }

  if (hasLocalData && hasMongoData) {
    return (
      <Alert className="mb-6 border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
        <Database className="h-4 w-4" />
        <AlertDescription className="text-blue-800 dark:text-blue-200">
          📊 Using MongoDB with {mongoStore.transactions.length} transactions. 
          Local storage has {localStore.transactions.length} transactions (can be cleared).
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}
