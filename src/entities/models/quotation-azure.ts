import { OperatingSystem, PaymentOptionAzure, PurchaseOptionAzure, TierOptionsAzure } from 'entities/enums';

export interface AzureInputModel {
  operatingSystem: OperatingSystem,
  tierOptions: TierOptionsAzure,
  purchaseOption: PurchaseOptionAzure,
  paymentOption: PaymentOptionAzure
}
