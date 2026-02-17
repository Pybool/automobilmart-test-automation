import mongoose, { Schema, Document } from "mongoose";

export interface UserAttrs {
  email: string;
  isEmailVerified: boolean;
  googleId?: string;
  firstName: String,
  lastName: String,
  avatar?: string;
  role?: "user" | "admin";
  hasVirtualAccount: boolean;
  phoneNumber: string;
  bankName: string;
  bankCode: string;
  accountNumber: string;
  paystackCustomerCode: string;
  sellerRecipientCode: string;
}

export interface UserDoc extends Document, UserAttrs {}

const UserSchema = new Schema<UserDoc>(
  {
    email: { type: String, required: true, unique: true, index: true },
    isEmailVerified: { type: Boolean, default: false },
    googleId: { type: String },
    firstName: String,
    lastName: String,
    avatar: { type: String },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    hasVirtualAccount: { type: Boolean, default: false },
    phoneNumber: String,
    bankName: String,
    bankCode: String,
    accountNumber: String,
    paystackCustomerCode: String,
    sellerRecipientCode: String,
  },
  { timestamps: true }
);

export const User = mongoose.model<UserDoc>("User", UserSchema);
export type UserDocument = mongoose.HydratedDocument<mongoose.InferSchemaType<typeof UserSchema>>;

