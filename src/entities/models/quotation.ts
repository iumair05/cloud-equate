import {
  OsLicenseModel,
  OperatingSystem,
  InstanceTenancyAWS,
  PurchaseOptionAWS,
  ReservationTerm,
  PaymentOptionAWS,
  UsageType,
  DetailedUsageType,
} from "entities/enums";
import { InstanceModel } from "./instance.model";

export type InstanceRecommendation = {
  /**
   * The instance class of the recommended server type in the primary region.
   * Undefined if no recommendation could be found.
   */
  primary?: InstanceModel;
  /**
   * The instance class of the recommended server type in the backup region.
   * Undefined if no recommendation could be found, or if a backupRegion was not specified in the query.
   */
  backup?: InstanceModel;
};

export interface AwsInputModel {
  osLicenseModel: OsLicenseModel;
  operatingSystem: OperatingSystem;
  tenancy: InstanceTenancyAWS;
  purchaseOption: PurchaseOptionAWS;
  reservationTerm: ReservationTerm;
  paymentOption: PaymentOptionAWS;
}

export interface Dimension {
  amount: number;
  unit: string;
}

export interface QuotationModel {
  instance: string;
  tier: string;
  sid: string;
  regionId: number;
  type: DetailedUsageType;
  dimensions: Dimension[];
  storageCode: string;
  storageType: string;
  storageSpace: number;
}
