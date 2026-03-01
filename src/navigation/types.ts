export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  PaymentConfirm: {
    amount: string;
    recipient: string;
    currency?: string;
  };
};
