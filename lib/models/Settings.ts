import mongoose from 'mongoose';
import type { UserSettings } from '@/lib/lebalance/types';

const SettingsSchema = new mongoose.Schema<UserSettings & { deviceId: string }>(
  {
    deviceId: {
      type: String,
      required: true,
      unique: true,
    },
    initialBalance: {
      type: Number,
      required: true,
      default: 0,
    },
    onboardingCompleted: {
      type: Boolean,
      required: true,
      default: false,
    },
    createdAt: {
      type: Number,
      required: true,
    },
  },
  {
    toJSON: {
      transform: function (doc, ret: any) {
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export default mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);
