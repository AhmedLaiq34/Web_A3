import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ILead extends Document {
  name: string;
  email: string;
  phone: string;
  propertyInterest: string;
  budget: number;
  status: 'New' | 'Assigned' | 'Contacted' | 'In Progress' | 'Closed' | 'Lost';
  notes: string;
  assignedTo?: mongoose.Types.ObjectId;
  score: 'High' | 'Medium' | 'Low';
  source: string;
  followUpDate?: Date;
  lastActivityAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema = new Schema<ILead>({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    trim: true,
    lowercase: true,
  },
  phone: {
    type: String,
    required: [true, 'Please provide a phone number'],
    trim: true,
  },
  propertyInterest: {
    type: String,
    required: [true, 'Please provide property interest'],
    trim: true,
  },
  budget: {
    type: Number,
    required: [true, 'Please provide a budget'],
    min: [0, 'Budget cannot be negative'],
  },
  status: {
    type: String,
    enum: ['New', 'Assigned', 'Contacted', 'In Progress', 'Closed', 'Lost'],
    default: 'New',
  },
  notes: {
    type: String,
    trim: true,
    default: '',
  },
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  score: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    default: 'Low',
  },
  source: {
    type: String,
    enum: ['Facebook Ads', 'Walk-in', 'Website', 'Referral', 'Other'],
    default: 'Other',
  },
  followUpDate: {
    type: Date,
    default: null,
  },
  lastActivityAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

LeadSchema.pre('save', function () {
  if (this.isModified('budget')) {
    if (this.budget > 20000000) {
      this.score = 'High';
    } else if (this.budget >= 10000000) {
      this.score = 'Medium';
    } else {
      this.score = 'Low';
    }
  }
});

const Lead: Model<ILead> = mongoose.models.Lead || mongoose.model<ILead>('Lead', LeadSchema);
export default Lead;