import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IActivity extends Document {
  lead: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  action: string;
  description: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

const ActivitySchema = new Schema<IActivity>({
  lead: {
    type: Schema.Types.ObjectId,
    ref: 'Lead',
    required: true,
    index: true,
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  action: {
    type: String,
    required: true,
    enum: ['created', 'updated', 'assigned', 'status_changed', 'note_added', 'follow_up_set', 'deleted'],
  },
  description: {
    type: String,
    required: true,
  },
  metadata: {
    type: Schema.Types.Mixed,
    default: {},
  },
}, {
  timestamps: true,
});

ActivitySchema.index({ lead: 1, createdAt: -1 });

const Activity: Model<IActivity> = mongoose.models.Activity || mongoose.model<IActivity>('Activity', ActivitySchema);
export default Activity;
