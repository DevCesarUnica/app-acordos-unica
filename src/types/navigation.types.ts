import { AgreementCalculationInput, AgreementCalculationResult } from './agreement.types';

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Agreements: undefined;
  Calculator: undefined;
  Profile: undefined;
};

export type AgreementsStackParamList = {
  AgreementList: undefined;
  AgreementDetail: { agreementId: string };
  AgreementForm: undefined;
  AgreementSummary: {
    input: AgreementCalculationInput;
    result: AgreementCalculationResult;
  };
  PaymentUpdate: { agreementId: string };
};
