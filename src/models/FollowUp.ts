import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IFollowUp extends Document {
  lead: mongoose.Types.ObjectId;
  agent: mongoose.Types.ObjectId;
  followUpDate: Date;
  notes: string;
  completed: boolean;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const FollowUpSchema = new Schema<IFollowUp>({
  lead: {
    type: Schema.Types.ObjectId,
    ref: 'Lead',
    required: true,
    index: true,
  },
  agent: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  followUpDate: {
    type: Date,
    required: true,
  },
  notes: {
    type: String,
    trim: true,
    default: '',
  },
  completed: {
    type: Boolean,
    default: false,
  },
  completedAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
});

FollowUpSchema.index({ agent: 1, followUpDate: 1 });
FollowUpSchema.index({ completed: 1, followUpDate: 1 });

const FollowUp: Model<IFollowUp> = mongoose.models.FollowUp || mongoose.model<IFollowUp>('FollowUp', FollowUpSchema);
export default FollowUp;
