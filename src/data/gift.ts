import { RECIPIENT_NAME } from '../config';

export interface GiftVoucher {
  eyebrow: string;
  title: string;
  subtitle: string;
  note: string;
  code: string;
}

export const giftRecipientName = RECIPIENT_NAME
  ? RECIPIENT_NAME.charAt(0).toUpperCase() + RECIPIENT_NAME.slice(1).toLowerCase()
  : 'You';

export const GIFT_VOUCHER: GiftVoucher = {
  eyebrow: 'Birthday Voucher • For ' + giftRecipientName,
  title: 'Coffee & Mocha Cake Date',
  subtitle: "My treat, anytime you're free.",
  note: 'No rush and no expiration date — just good coffee, something sweet, and an easy unhurried hangout whenever your schedule feels light.',
  code: 'VALID ANYTIME ✨',
};
