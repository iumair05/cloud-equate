import { CloudVendor } from 'entities/enums';

export type Region = {
  // vendor: CloudVendor
  // name: string;
  // displayName: string;
  compareRegionId?: number;

  code: string;
  location: string;
  id: number;
  vendor: CloudVendor;
};

/**
 * Repository adapter for region options cache
 */
export interface RegionRepository {
  /**
   * Upsert a new region to a vendor's list of regions.
   * @param vendor Vendor the region is for.
   * @param region Region name.
   */
  putRegion(region: Region): Promise<void>;

  /**
   * Retrieve list of supported regions for a vendor.
   * @param vendor The vendor to retrieve supported regions for.
   */
  listRegions(vendor: CloudVendor): Promise<Region[]>;
}
